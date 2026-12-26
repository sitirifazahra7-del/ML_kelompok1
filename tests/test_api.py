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

        rnd = client.get("/api/dataset/random?department=Dresses")
        assert rnd.status_code == 200
        assert rnd.json()["department_name"] == "Dresses"
        assert "review_text" in rnd.json()

        fav = client.get("/favicon.ico")
        assert fav.status_code == 200


def test_history_filtering_stats_and_admin_management():
    with TestClient(app) as client:
        # User membuat 2 prediksi (1 positif, 1 negatif)
        user = login_client(client, "mahasiswa", "uasml2026")
        assert user["role"] == "user"

        r1 = client.post(
            "/api/predict",
            json={
                "age": 26,
                "positive_feedback_count": 3,
                "division_name": "General",
                "department_name": "Dresses",
                "class_name": "Dresses",
                "title": "Nyaman sekali",
                "review_text": "Bahannya lembut dan pas di badan",
            },
        )
        assert r1.status_code == 200
        assert r1.json()["prediction"] == 1

        r2 = client.post(
            "/api/predict",
            json={
                "age": 34,
                "positive_feedback_count": 5,
                "division_name": "General",
                "department_name": "Tops",
                "class_name": "Blouses",
                "title": "Kecewa",
                "review_text": "Ukurannya kekecilan, bahan tipis dan mau saya kembalikan",
            },
        )
        assert r2.status_code == 200
        assert r2.json()["prediction"] == 0

        hist_all = client.get("/api/history?limit=1&offset=0")
        assert hist_all.status_code == 200
        payload = hist_all.json()
        assert len(payload["items"]) == 1
        assert payload["total"] == 2
        assert payload["stats"]["total"] == 2
        assert payload["stats"]["recommended_count"] == 1
        assert payload["stats"]["not_recommended_count"] == 1

        hist_filtered = client.get("/api/history?recommended=0&search=kekecilan")
        assert hist_filtered.status_code == 200
        assert hist_filtered.json()["total"] == 1

        # User biasa ditolak mengakses endpoint admin
        assert client.get("/api/admin/overview").status_code == 403
        assert client.get("/api/admin/users").status_code == 403
        assert client.get("/api/admin/predictions").status_code == 403
        assert (
            client.post(
                "/api/admin/simulate",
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

        # Register akun ekstra untuk uji manajemen admin
        client.post("/api/auth/logout")
        extra_reg = client.post(
            "/api/auth/register",
            json={"username": "tester_extra", "full_name": "Tester Extra", "password": "secret123"},
        )
        assert extra_reg.status_code == 200
        extra_id = extra_reg.json()["user"]["id"]
        client.post("/api/auth/logout")

        # Login sebagai admin
        admin = login_client(client, "admin", "admin123")
        ov = client.get("/api/admin/overview")
        assert ov.status_code == 200
        ov_data = ov.json()
        assert ov_data["users"]["total"] >= 3
        assert ov_data["predictions"]["total"] == 2

        users_res = client.get("/api/admin/users")
        assert users_res.status_code == 200
        assert all("password_hash" not in u for u in users_res.json()["items"])

        # Admin tidak boleh mengubah role atau menghapus dirinya sendiri
        assert (
            client.patch(f"/api/admin/users/{admin['id']}/role", json={"role": "user"}).status_code
            == 400
        )
        assert client.delete(f"/api/admin/users/{admin['id']}").status_code == 400

        # Admin mengubah role tester_extra lalu menghapusnya
        promote = client.patch(f"/api/admin/users/{extra_id}/role", json={"role": "admin"})
        assert promote.status_code == 200
        assert promote.json()["user"]["role"] == "admin"

        del_user = client.delete(f"/api/admin/users/{extra_id}")
        assert del_user.status_code == 200

        # Admin simulate sampel dataset tanpa menyimpan riwayat
        sim = client.post(
            "/api/admin/simulate",
            json={
                "age": 28,
                "positive_feedback_count": 2,
                "division_name": "General",
                "department_name": "Dresses",
                "class_name": "Dresses",
                "title": "Great fit",
                "review_text": "Love this dress! Comfortable fabric and flattering fit.",
                "save_history": True,
            },
        )
        assert sim.status_code == 200
        assert sim.json()["prediction"] == 1
        assert "history_entry" not in sim.json()

        # Log audit prediksi admin dan penghapusan log
        preds = client.get("/api/admin/predictions?recommended=0")
        assert preds.status_code == 200
        assert preds.json()["total"] == 1
        pred_id = preds.json()["items"][0]["id"]
        assert client.delete(f"/api/admin/predictions/{pred_id}").status_code == 200
        assert client.get("/api/admin/predictions").json()["total"] == 1

        # Filter dataset samples by class_name
        cls_ds = client.get("/api/dataset/samples?department=Dresses&class_name=Dresses&limit=5")
        assert cls_ds.status_code == 200
        assert cls_ds.json()["total"] > 0

        # Admin membuat akun baru, reset password, lalu hapus akun
        created = client.post(
            "/api/admin/users",
            json={
                "username": "nadia_test",
                "full_name": "Nadia Putri",
                "password": "password123",
                "role": "user",
            },
        )
        assert created.status_code == 200
        nadia_id = created.json()["user"]["id"]
        assert (
            client.post(
                f"/api/admin/users/{nadia_id}/reset-password",
                json={"new_password": "newpassword123"},
            ).status_code
            == 200
        )

        # Login sebagai nadia dengan password baru, update profil, ubah password, uji negasi Indonesia
        client.post("/api/auth/logout")
        nadia = login_client(client, "nadia_test", "newpassword123")
        assert nadia["full_name"] == "Nadia Putri"

        prof = client.patch("/api/auth/profile", json={"full_name": "Nadia S."})
        assert prof.status_code == 200
        assert prof.json()["user"]["full_name"] == "Nadia S."

        assert (
            client.post(
                "/api/auth/change-password",
                json={"current_password": "newpassword123", "new_password": "finalpass123"},
            ).status_code
            == 200
        )

        neg_test = client.post(
            "/api/predict",
            json={
                "age": 27,
                "positive_feedback_count": 3,
                "division_name": "General",
                "department_name": "Tops",
                "class_name": "Blouses",
                "title": "Nyaman sekali",
                "review_text": "Bahannya adem, sangat lembut, tidak panas dan tidak tipis",
            },
        )
        assert neg_test.status_code == 200
        assert neg_test.json()["prediction"] == 1

        dept_hist = client.get("/api/history?department=Tops")
        assert dept_hist.status_code == 200
        assert dept_hist.json()["total"] == 1

        client.post("/api/auth/logout")
        login_client(client, "admin", "admin123")
        assert client.delete(f"/api/admin/users/{nadia_id}").status_code == 200


def test_public_session_demo_predict_and_aspect_insights():
    with TestClient(app) as client:
        sess_guest = client.get("/api/auth/session")
        assert sess_guest.status_code == 200
        assert sess_guest.json() == {"authenticated": False, "user": None}

        demo = client.post(
            "/api/demo/predict",
            json={
                "age": 30,
                "positive_feedback_count": 2,
                "division_name": "General",
                "department_name": "Dresses",
                "class_name": "Dresses",
                "title": "",
                "review_text": "Kecewa banget, ukurannya kekecilan dan bahannya terasa tipis.",
                "save_history": True,
            },
        )
        assert demo.status_code == 200
        body = demo.json()
        assert body["prediction"] == 0
        assert "history_entry" not in body
        assert len(body["summary"]["aspect_insights"]) >= 1

        login_client(client, "mahasiswa", "uasml2026")
        sess_auth = client.get("/api/auth/session")
        assert sess_auth.status_code == 200
        assert sess_auth.json()["authenticated"] is True
        assert sess_auth.json()["user"]["username"] == "mahasiswa"

        client.post("/api/auth/logout")
        login_client(client, "admin", "admin123")
        ev = client.get("/api/evaluation")
        assert ev.status_code == 200
        assert "pr_auc_positive" in ev.json()["metrics"]
        assert "pr_auc_negative" in ev.json()["metrics"]
