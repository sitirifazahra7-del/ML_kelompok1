import os
import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(autouse=True)
def isolated_db(tmp_path, monkeypatch):
    db_file = tmp_path / "test_ulasmode.db"
    monkeypatch.setenv("ULASMODE_DB_PATH", str(db_file))
    yield


def login_client(client: TestClient, username: str = "admin", password: str = "admin123"):
    res = client.post("/api/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200
    return res.json()["user"]


def test_unauthenticated_endpoints_blocked():
    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        assert client.get("/api/auth/me").status_code == 401
        assert client.get("/api/metadata").status_code == 401
        assert client.get("/api/history").status_code == 401
        assert client.get("/api/evaluation").status_code == 401
        assert (
            client.post(
                "/api/predict",
                json={
                    "age": 28,
                    "positive_feedback_count": 0,
                    "division_name": "General",
                    "department_name": "Dresses",
                    "class_name": "Dresses",
                    "title": "",
                    "review_text": "Love it",
                },
            ).status_code
            == 401
        )


def test_full_7_step_flow_login_predict_history_logout():
    with TestClient(app) as client:
        # 1. Login gagal lalu login berhasil sebagai user (mahasiswa)
        bad = client.post("/api/auth/login", json={"username": "mahasiswa", "password": "wrong"})
        assert bad.status_code == 401

        user = login_client(client, "mahasiswa", "uasml2026")
        assert user["username"] == "mahasiswa"
        assert user["role"] == "user"

        # 2. Dashboard metadata & performa model
        meta = client.get("/api/metadata")
        assert meta.status_code == 200
        assert meta.json()["metrics"]["accuracy"] == 0.8899
        assert meta.json()["bounds"]["age"]["min"] == 18

        # User tidak boleh mengakses endpoint khusus admin (403)
        assert client.get("/api/evaluation").status_code == 403
        assert client.get("/api/dataset/samples").status_code == 403

        # 3 & 4. Validasi input invalid ditolak (422)
        too_short = client.post(
            "/api/predict",
            json={
                "age": 25,
                "positive_feedback_count": 0,
                "division_name": "General",
                "department_name": "Dresses",
                "class_name": "Dresses",
                "title": "",
                "review_text": "ab",
            },
        )
        assert too_short.status_code == 422

        invalid_tax = client.post(
            "/api/predict",
            json={
                "age": 30,
                "positive_feedback_count": 1,
                "division_name": "Initmates",
                "department_name": "Jackets",
                "class_name": "Jeans",
                "title": "Bagus",
                "review_text": "Nyaman dipakai",
            },
        )
        assert invalid_tax.status_code == 422

        # 5 & 6. Prediksi AI (.joblib) & tersimpan ke riwayat SQLite
        pred = client.post(
            "/api/predict",
            json={
                "age": 28,
                "positive_feedback_count": 2,
                "division_name": "General",
                "department_name": "Dresses",
                "class_name": "Dresses",
                "title": "",
                "review_text": "Love this dress! Comfortable fabric, flattering fit, true to size.",
            },
        )
        assert pred.status_code == 200
        body = pred.json()
        assert body["prediction"] == 1
        assert abs(body["probabilities"]["recommended"] - 0.952794) < 1e-4
        assert body["history_entry"]["id"] >= 1

        hist = client.get("/api/history")
        assert hist.status_code == 200
        assert hist.json()["total"] == 1
        item_id = hist.json()["items"][0]["id"]

        # Hapus item riwayat
        assert client.delete(f"/api/history/{item_id}").status_code == 200
        assert client.get("/api/history").json()["total"] == 0

        # 7. Logout menghapus sesi di server
        out = client.post("/api/auth/logout")
        assert out.status_code == 200
        assert client.get("/api/auth/me").status_code == 401
        assert client.get("/api/history").status_code == 401


def test_register_and_user_history_isolation():
    with TestClient(app) as client:
        reg = client.post(
            "/api/auth/register",
            json={"username": "rizka99", "full_name": "Rizka", "password": "secret123"},
        )
        assert reg.status_code == 200
        assert reg.json()["user"]["username"] == "rizka99"

        # Prediksi berbahasa Indonesia
        pred = client.post(
            "/api/predict",
            json={
                "age": 27,
                "positive_feedback_count": 1,
                "division_name": "General",
                "department_name": "Dresses",
                "class_name": "Dresses",
                "title": "Sangat suka",
                "review_text": "Gaun ini sangat bagus, nyaman dipakai, bahan lembut dan pas di badan",
            },
        )
        assert pred.status_code == 200
        assert pred.json()["prediction"] == 1
        assert pred.json()["translated_from_id"] is True
        assert client.get("/api/history").json()["total"] == 1

        # Logout lalu login sebagai mahasiswa: riwayat harus terisolasi (0)
        client.post("/api/auth/logout")
        login_client(client, "mahasiswa", "uasml2026")
        assert client.get("/api/history").json()["total"] == 0


def test_evaluation_and_dataset_endpoints_authenticated():
    with TestClient(app) as client:
        admin = login_client(client)
        assert admin["role"] == "admin"

        # Admin tidak boleh mengakses fitur prediksi & riwayat (403)
        assert (
            client.post(
                "/api/predict",
                json={
                    "age": 28,
                    "positive_feedback_count": 0,
                    "division_name": "General",
                    "department_name": "Dresses",
                    "class_name": "Dresses",
                    "title": "",
                    "review_text": "Love this dress!",
                },
            ).status_code
            == 403
        )
        assert client.get("/api/history").status_code == 403

        ev = client.get("/api/evaluation")
        assert ev.status_code == 200
        ev_data = ev.json()
        assert ev_data["metrics"]["accuracy"] == 0.8899
        assert ev_data["metrics"]["roc_auc"] == 0.9435
        assert ev_data["confusion_matrix"]["matrix"] == [[626, 89], [344, 2874]]

        ds = client.get("/api/dataset/samples?recommended=0&limit=5")
        assert ds.status_code == 200
        assert ds.json()["total"] == 3575

        rnd = client.get("/api/dataset/random")
        assert rnd.status_code == 200
        assert "review_text" in rnd.json()
