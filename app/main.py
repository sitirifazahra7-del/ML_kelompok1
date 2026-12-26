from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import Cookie, Depends, FastAPI, HTTPException, Query, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, model_validator

from app import db
from app.ml_service import FashionMLService

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
SESSION_COOKIE = "ulasmode_session"
ml_service: FashionMLService | None = None


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=60)
    password: str = Field(..., min_length=1, max_length=128)


class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9_.-]+$")
    full_name: str = Field(default="", max_length=80)
    password: str = Field(..., min_length=6, max_length=128)


class PredictRequest(BaseModel):
    age: int = Field(..., ge=15, le=100, description="Usia pembeli (15–100)")
    positive_feedback_count: int = Field(
        default=0, ge=0, le=500, description="Jumlah vote membantu (>= 0)"
    )
    division_name: str = Field(..., min_length=1)
    department_name: str = Field(..., min_length=1)
    class_name: str = Field(..., min_length=1)
    title: str = Field(default="", max_length=200)
    review_text: str = Field(default="", max_length=4000)
    save_history: bool = Field(default=True)

    @model_validator(mode="after")
    def validate_text_not_blank(self) -> "PredictRequest":
        combined = f"{self.title.strip()} {self.review_text.strip()}".strip()
        if len(combined) < 3:
            raise ValueError("Ulasan minimal harus berisi 3 karakter.")
        return self


@asynccontextmanager
async def lifespan(_: FastAPI):
    global ml_service
    db.init_db()
    ml_service = FashionMLService.load()
    yield


app = FastAPI(
    title="UlasMode — Rekomendasi Busana Wanita",
    version="2.0.0",
    lifespan=lifespan,
)


def get_service() -> FashionMLService:
    global ml_service
    if ml_service is None:
        ml_service = FashionMLService.load()
    return ml_service


def require_user(
    session_token: str | None = Cookie(default=None, alias=SESSION_COOKIE),
) -> dict[str, Any]:
    user = db.get_user_by_session(session_token)
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Sesi tidak valid atau sudah berakhir. Silakan login terlebih dahulu.",
        )
    return user


def require_admin(user: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    if user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Akses ditolak. Fitur ini hanya tersedia untuk akun admin.",
        )
    return user


def require_predictor(user: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    if user.get("role") != "user":
        raise HTTPException(
            status_code=403,
            detail="Akses ditolak. Akun admin tidak diperbolehkan melakukan prediksi.",
        )
    return user


@app.get("/api/health")
def health() -> dict[str, Any]:
    svc = get_service()
    return {
        "status": "ok",
        "model_loaded": svc.model is not None,
        "dataset_rows": int(len(svc.df)),
    }


@app.post("/api/auth/login")
def login(payload: LoginRequest, response: Response) -> dict[str, Any]:
    user = db.authenticate_user(payload.username, payload.password)
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Username atau password salah. Periksa kembali kredensial Anda.",
        )

    token = db.create_session(user["id"])
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=db.SESSION_TTL_HOURS * 3600,
    )
    return {"user": user}


@app.post("/api/auth/register")
def register(payload: RegisterRequest, response: Response) -> dict[str, Any]:
    try:
        user = db.register_user(payload.username, payload.full_name, payload.password)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    token = db.create_session(user["id"])
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=db.SESSION_TTL_HOURS * 3600,
    )
    return {"user": user}


@app.post("/api/auth/logout")
def logout(
    response: Response,
    session_token: str | None = Cookie(default=None, alias=SESSION_COOKIE),
) -> dict[str, str]:
    db.delete_session(session_token)
    response.delete_cookie(key=SESSION_COOKIE, samesite="lax")
    return {"status": "logged_out"}


@app.get("/api/auth/me")
def me(user: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    return {"authenticated": True, "user": user}


@app.get("/api/metadata")
def metadata(_: dict[str, Any] = Depends(require_user)) -> dict[str, Any]:
    return get_service().get_metadata_payload()


@app.post("/api/predict")
def predict(
    payload: PredictRequest,
    user: dict[str, Any] = Depends(require_predictor),
) -> dict[str, Any]:
    svc = get_service()
    if not svc.is_valid_combination(
        payload.division_name, payload.department_name, payload.class_name
    ):
        raise HTTPException(
            status_code=422,
            detail=(
                f"Kombinasi kategori tidak valid: "
                f"{payload.division_name} -> {payload.department_name} -> {payload.class_name}"
            ),
        )

    result = svc.predict(
        age=payload.age,
        positive_feedback_count=payload.positive_feedback_count,
        division_name=payload.division_name,
        department_name=payload.department_name,
        class_name=payload.class_name,
        title=payload.title,
        review_text=payload.review_text,
    )

    if payload.save_history:
        saved_item = db.save_prediction_history(
            user["id"],
            title=payload.title.strip(),
            review_text=payload.review_text.strip(),
            division_name=payload.division_name,
            department_name=payload.department_name,
            class_name=payload.class_name,
            age=payload.age,
            positive_feedback_count=payload.positive_feedback_count,
            prediction=result["prediction"],
            label_id=result["label_id"],
            confidence=result["confidence"],
            prob_recommended=result["probabilities"]["recommended"],
            prob_not_recommended=result["probabilities"]["not_recommended"],
        )
        result["history_entry"] = saved_item

    return result


@app.get("/api/history")
def get_history(
    limit: int = Query(default=20, ge=1, le=100),
    user: dict[str, Any] = Depends(require_predictor),
) -> dict[str, Any]:
    items = db.list_prediction_history(user["id"], limit=limit)
    return {"items": items, "total": len(items)}


@app.delete("/api/history/{item_id}")
def delete_history_item(
    item_id: int,
    user: dict[str, Any] = Depends(require_predictor),
) -> dict[str, str]:
    deleted = db.delete_prediction_history_item(user["id"], item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Riwayat tidak ditemukan.")
    return {"status": "deleted"}


@app.delete("/api/history")
def clear_history(user: dict[str, Any] = Depends(require_predictor)) -> dict[str, str]:
    db.clear_prediction_history(user["id"])
    return {"status": "cleared"}


@app.get("/api/evaluation")
def evaluation(_: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    svc = get_service()
    assert svc.evaluation_cache is not None
    return svc.evaluation_cache


@app.get("/api/dataset/samples")
def dataset_samples(
    division: str | None = Query(default=None),
    department: str | None = Query(default=None),
    recommended: int | None = Query(default=None, ge=0, le=1),
    search: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=12, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    return get_service().query_samples(
        division=division,
        department=department,
        recommended=recommended,
        search=search,
        limit=limit,
        offset=offset,
    )


@app.get("/api/dataset/random")
def dataset_random(
    recommended: int | None = Query(default=None, ge=0, le=1),
    _: dict[str, Any] = Depends(require_user),
) -> dict[str, Any]:
    return get_service().get_random_sample(recommended=recommended)


app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")
