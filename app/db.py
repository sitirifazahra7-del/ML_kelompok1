from __future__ import annotations

import hashlib
import hmac
import os
import secrets
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB_PATH = BASE_DIR / "data" / "ulasmode.db"
SESSION_TTL_HOURS = 24


def get_db_path() -> Path:
    override = os.environ.get("VELOURA_DB_PATH") or os.environ.get("ULASMODE_DB_PATH")
    return Path(override) if override else DEFAULT_DB_PATH


@contextmanager
def get_conn() -> Iterator[sqlite3.Connection]:
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def hash_password(password: str, salt: str | None = None) -> str:
    salt_hex = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt_hex.encode("utf-8"),
        120_000,
    ).hex()
    return f"{salt_hex}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    if "$" not in stored_hash:
        return False
    salt_hex, expected_digest = stored_hash.split("$", 1)
    actual_hash = hash_password(password, salt_hex)
    return hmac.compare_digest(actual_hash, f"{salt_hex}${expected_digest}")


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                full_name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires_at TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS prediction_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                review_text TEXT NOT NULL,
                division_name TEXT NOT NULL,
                department_name TEXT NOT NULL,
                class_name TEXT NOT NULL,
                age INTEGER NOT NULL,
                positive_feedback_count INTEGER NOT NULL,
                prediction INTEGER NOT NULL,
                label_id TEXT NOT NULL,
                confidence REAL NOT NULL,
                prob_recommended REAL NOT NULL,
                prob_not_recommended REAL NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_history_user_id
                ON prediction_history (user_id, id DESC);

            CREATE INDEX IF NOT EXISTS idx_sessions_expires
                ON sessions (expires_at);
            """
        )

        # Seed default accounts if not present (override passwords via env vars)
        admin_pw = os.environ.get("ULASMODE_ADMIN_PASSWORD", "admin123")
        user_pw = os.environ.get("ULASMODE_USER_PASSWORD", "uasml2026")
        now_iso = datetime.now(timezone.utc).isoformat()
        defaults = [
            ("admin", "Administrator Kelompok 1", "admin", admin_pw),
            ("mahasiswa", "Penguji UAS ML", "user", user_pw),
        ]
        for username, full_name, role, raw_pw in defaults:
            existing = conn.execute(
                "SELECT id FROM users WHERE username = ?", (username,)
            ).fetchone()
            if existing is None:
                conn.execute(
                    """
                    INSERT INTO users (username, full_name, role, password_hash, created_at)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (username, full_name, role, hash_password(raw_pw), now_iso),
                )


def authenticate_user(username: str, password: str) -> dict[str, Any] | None:
    clean_user = username.strip().lower()
    with get_conn() as conn:
        row = conn.execute(
            "SELECT id, username, full_name, role, password_hash FROM users WHERE LOWER(username) = ?",
            (clean_user,),
        ).fetchone()
        if row is None or not verify_password(password, str(row["password_hash"])):
            return None
        return {
            "id": int(row["id"]),
            "username": str(row["username"]),
            "full_name": str(row["full_name"]),
            "role": str(row["role"]),
        }


def register_user(username: str, full_name: str, password: str) -> dict[str, Any]:
    clean_user = username.strip()
    clean_name = full_name.strip() or clean_user
    now_iso = datetime.now(timezone.utc).isoformat()

    with get_conn() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE LOWER(username) = ?", (clean_user.lower(),)
        ).fetchone()
        if existing is not None:
            raise ValueError("Username sudah terdaftar. Silakan gunakan username lain.")

        cur = conn.execute(
            """
            INSERT INTO users (username, full_name, role, password_hash, created_at)
            VALUES (?, ?, 'user', ?, ?)
            """,
            (clean_user, clean_name, hash_password(password), now_iso),
        )
        return {
            "id": int(cur.lastrowid),
            "username": clean_user,
            "full_name": clean_name,
            "role": "user",
        }


def create_session(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    expires = now + timedelta(hours=SESSION_TTL_HOURS)
    with get_conn() as conn:
        conn.execute(
            "DELETE FROM sessions WHERE expires_at <= ?",
            (now.isoformat(),),
        )
        conn.execute(
            "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
            (token, user_id, expires.isoformat(), now.isoformat()),
        )
    return token


def get_user_by_session(token: str | None) -> dict[str, Any] | None:
    if not token:
        return None
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.username, u.full_name, u.role, s.expires_at
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
        if row is None:
            return None

        expires_at = datetime.fromisoformat(str(row["expires_at"]))
        if datetime.now(timezone.utc) >= expires_at:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            return None

        return {
            "id": int(row["id"]),
            "username": str(row["username"]),
            "full_name": str(row["full_name"]),
            "role": str(row["role"]),
        }


def delete_session(token: str | None) -> None:
    if not token:
        return
    with get_conn() as conn:
        conn.execute("DELETE FROM sessions WHERE token = ?", (token,))


def save_prediction_history(
    user_id: int,
    *,
    title: str,
    review_text: str,
    division_name: str,
    department_name: str,
    class_name: str,
    age: int,
    positive_feedback_count: int,
    prediction: int,
    label_id: str,
    confidence: float,
    prob_recommended: float,
    prob_not_recommended: float,
) -> dict[str, Any]:
    now_iso = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO prediction_history (
                user_id, title, review_text, division_name, department_name, class_name,
                age, positive_feedback_count, prediction, label_id, confidence,
                prob_recommended, prob_not_recommended, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                title,
                review_text,
                division_name,
                department_name,
                class_name,
                age,
                positive_feedback_count,
                prediction,
                label_id,
                confidence,
                prob_recommended,
                prob_not_recommended,
                now_iso,
            ),
        )
        return {
            "id": int(cur.lastrowid),
            "title": title,
            "review_text": review_text,
            "division_name": division_name,
            "department_name": department_name,
            "class_name": class_name,
            "age": age,
            "positive_feedback_count": positive_feedback_count,
            "prediction": prediction,
            "label_id": label_id,
            "confidence": confidence,
            "prob_recommended": prob_recommended,
            "prob_not_recommended": prob_not_recommended,
            "created_at": now_iso,
        }


def list_prediction_history(user_id: int, limit: int = 20) -> list[dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT id, title, review_text, division_name, department_name, class_name,
                   age, positive_feedback_count, prediction, label_id, confidence,
                   prob_recommended, prob_not_recommended, created_at
            FROM prediction_history
            WHERE user_id = ?
            ORDER BY id DESC
            LIMIT ?
            """,
            (user_id, limit),
        ).fetchall()
        return [dict(row) for row in rows]


def delete_prediction_history_item(user_id: int, item_id: int) -> bool:
    with get_conn() as conn:
        cur = conn.execute(
            "DELETE FROM prediction_history WHERE id = ? AND user_id = ?",
            (item_id, user_id),
        )
        return cur.rowcount > 0


def clear_prediction_history(user_id: int) -> None:
    with get_conn() as conn:
        conn.execute("DELETE FROM prediction_history WHERE user_id = ?", (user_id,))


def query_prediction_history(
    user_id: int,
    *,
    limit: int = 50,
    offset: int = 0,
    search: str | None = None,
    prediction: int | None = None,
    department: str | None = None,
) -> dict[str, Any]:
    clauses = ["user_id = ?"]
    params: list[Any] = [user_id]

    if prediction in (0, 1):
        clauses.append("prediction = ?")
        params.append(prediction)

    if department and department.strip():
        clauses.append("department_name = ?")
        params.append(department.strip())

    if search and search.strip():
        like = f"%{search.strip().lower()}%"
        clauses.append(
            "(LOWER(title) LIKE ? OR LOWER(review_text) LIKE ? OR LOWER(class_name) LIKE ? OR LOWER(department_name) LIKE ?)"
        )
        params.extend([like, like, like, like])

    where_sql = " AND ".join(clauses)

    with get_conn() as conn:
        total_row = conn.execute(
            f"SELECT COUNT(*) AS cnt FROM prediction_history WHERE {where_sql}",
            params,
        ).fetchone()
        total = int(total_row["cnt"]) if total_row else 0

        rows = conn.execute(
            f"""
            SELECT id, title, review_text, division_name, department_name, class_name,
                   age, positive_feedback_count, prediction, label_id, confidence,
                   prob_recommended, prob_not_recommended, created_at
            FROM prediction_history
            WHERE {where_sql}
            ORDER BY id DESC
            LIMIT ? OFFSET ?
            """,
            [*params, limit, offset],
        ).fetchall()

        stats_row = conn.execute(
            """
            SELECT COUNT(*) AS total_all,
                   COALESCE(SUM(CASE WHEN prediction = 1 THEN 1 ELSE 0 END), 0) AS recommended_count,
                   COALESCE(SUM(CASE WHEN prediction = 0 THEN 1 ELSE 0 END), 0) AS not_recommended_count,
                   COALESCE(AVG(confidence), 0.0) AS avg_confidence
            FROM prediction_history
            WHERE user_id = ?
            """,
            (user_id,),
        ).fetchone()

    total_all = int(stats_row["total_all"]) if stats_row else 0
    rec_count = int(stats_row["recommended_count"]) if stats_row else 0
    not_rec_count = int(stats_row["not_recommended_count"]) if stats_row else 0
    avg_conf = float(stats_row["avg_confidence"]) if stats_row else 0.0

    return {
        "items": [dict(row) for row in rows],
        "total": total,
        "stats": {
            "total": total_all,
            "recommended_count": rec_count,
            "not_recommended_count": not_rec_count,
            "recommended_rate": round(rec_count / total_all, 4) if total_all else 0.0,
            "avg_confidence": round(avg_conf, 4) if total_all else 0.0,
        },
    }


def get_admin_overview() -> dict[str, Any]:
    now_iso = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        user_stats = conn.execute(
            """
            SELECT COUNT(*) AS total_users,
                   COALESCE(SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END), 0) AS admin_count,
                   COALESCE(SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END), 0) AS user_count
            FROM users
            """
        ).fetchone()

        session_stats = conn.execute(
            "SELECT COUNT(*) AS active_sessions FROM sessions WHERE expires_at > ?",
            (now_iso,),
        ).fetchone()

        pred_stats = conn.execute(
            """
            SELECT COUNT(*) AS total_predictions,
                   COALESCE(SUM(CASE WHEN prediction = 1 THEN 1 ELSE 0 END), 0) AS recommended_count,
                   COALESCE(SUM(CASE WHEN prediction = 0 THEN 1 ELSE 0 END), 0) AS not_recommended_count,
                   COALESCE(AVG(confidence), 0.0) AS avg_confidence
            FROM prediction_history
            """
        ).fetchone()

        recent_rows = conn.execute(
            """
            SELECT p.id, p.user_id, u.username, u.full_name,
                   p.title, p.review_text, p.division_name, p.department_name, p.class_name,
                   p.age, p.positive_feedback_count, p.prediction, p.label_id,
                   p.confidence, p.prob_recommended, p.prob_not_recommended, p.created_at
            FROM prediction_history p
            JOIN users u ON u.id = p.user_id
            ORDER BY p.id DESC
            LIMIT 8
            """
        ).fetchall()

    total_preds = int(pred_stats["total_predictions"]) if pred_stats else 0
    rec_preds = int(pred_stats["recommended_count"]) if pred_stats else 0
    not_rec_preds = int(pred_stats["not_recommended_count"]) if pred_stats else 0
    avg_conf = float(pred_stats["avg_confidence"]) if pred_stats else 0.0

    return {
        "users": {
            "total": int(user_stats["total_users"]) if user_stats else 0,
            "admins": int(user_stats["admin_count"]) if user_stats else 0,
            "regular_users": int(user_stats["user_count"]) if user_stats else 0,
            "active_sessions": int(session_stats["active_sessions"]) if session_stats else 0,
        },
        "predictions": {
            "total": total_preds,
            "recommended_count": rec_preds,
            "not_recommended_count": not_rec_preds,
            "recommended_rate": round(rec_preds / total_preds, 4) if total_preds else 0.0,
            "avg_confidence": round(avg_conf, 4) if total_preds else 0.0,
        },
        "recent_predictions": [dict(row) for row in recent_rows],
    }


def list_users_with_stats() -> list[dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT u.id, u.username, u.full_name, u.role, u.created_at,
                   COUNT(p.id) AS prediction_count,
                   MAX(p.created_at) AS last_prediction_at
            FROM users u
            LEFT JOIN prediction_history p ON p.user_id = u.id
            GROUP BY u.id
            ORDER BY u.id ASC
            """
        ).fetchall()
        return [
            {
                "id": int(r["id"]),
                "username": str(r["username"]),
                "full_name": str(r["full_name"]),
                "role": str(r["role"]),
                "created_at": str(r["created_at"]),
                "prediction_count": int(r["prediction_count"]),
                "last_prediction_at": str(r["last_prediction_at"]) if r["last_prediction_at"] else None,
            }
            for r in rows
        ]


def update_user_role(target_user_id: int, new_role: str, acting_admin_id: int) -> dict[str, Any]:
    if new_role not in ("user", "admin"):
        raise ValueError("Role harus bernilai 'user' atau 'admin'.")
    if target_user_id == acting_admin_id:
        raise ValueError("Anda tidak dapat mengubah role akun Anda sendiri.")

    with get_conn() as conn:
        row = conn.execute(
            "SELECT id, username, full_name, role, created_at FROM users WHERE id = ?",
            (target_user_id,),
        ).fetchone()
        if row is None:
            raise LookupError("Pengguna tidak ditemukan.")

        if str(row["role"]) == "admin" and new_role != "admin":
            admin_cnt = conn.execute(
                "SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'"
            ).fetchone()
            if admin_cnt and int(admin_cnt["cnt"]) <= 1:
                raise ValueError("Minimal harus tersisa satu akun admin aktif.")

        conn.execute(
            "UPDATE users SET role = ? WHERE id = ?",
            (new_role, target_user_id),
        )
        return {
            "id": int(row["id"]),
            "username": str(row["username"]),
            "full_name": str(row["full_name"]),
            "role": new_role,
            "created_at": str(row["created_at"]),
        }


def delete_user_account(target_user_id: int, acting_admin_id: int) -> bool:
    if target_user_id == acting_admin_id:
        raise ValueError("Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.")

    with get_conn() as conn:
        row = conn.execute(
            "SELECT id, role FROM users WHERE id = ?",
            (target_user_id,),
        ).fetchone()
        if row is None:
            return False

        if str(row["role"]) == "admin":
            admin_cnt = conn.execute(
                "SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'"
            ).fetchone()
            if admin_cnt and int(admin_cnt["cnt"]) <= 1:
                raise ValueError("Tidak dapat menghapus satu-satunya akun admin.")

        cur = conn.execute("DELETE FROM users WHERE id = ?", (target_user_id,))
        return cur.rowcount > 0


def list_all_predictions_admin(
    *,
    limit: int = 50,
    offset: int = 0,
    user_id: int | None = None,
    prediction: int | None = None,
    search: str | None = None,
) -> dict[str, Any]:
    clauses = ["1=1"]
    params: list[Any] = []

    if user_id is not None:
        clauses.append("p.user_id = ?")
        params.append(user_id)
    if prediction in (0, 1):
        clauses.append("p.prediction = ?")
        params.append(prediction)
    if search and search.strip():
        like = f"%{search.strip().lower()}%"
        clauses.append(
            "(LOWER(u.username) LIKE ? OR LOWER(u.full_name) LIKE ? OR LOWER(p.title) LIKE ? OR LOWER(p.review_text) LIKE ? OR LOWER(p.class_name) LIKE ?)"
        )
        params.extend([like, like, like, like, like])

    where_sql = " AND ".join(clauses)

    with get_conn() as conn:
        total_row = conn.execute(
            f"""
            SELECT COUNT(*) AS cnt
            FROM prediction_history p
            JOIN users u ON u.id = p.user_id
            WHERE {where_sql}
            """,
            params,
        ).fetchone()
        total = int(total_row["cnt"]) if total_row else 0

        rows = conn.execute(
            f"""
            SELECT p.id, p.user_id, u.username, u.full_name,
                   p.title, p.review_text, p.division_name, p.department_name, p.class_name,
                   p.age, p.positive_feedback_count, p.prediction, p.label_id,
                   p.confidence, p.prob_recommended, p.prob_not_recommended, p.created_at
            FROM prediction_history p
            JOIN users u ON u.id = p.user_id
            WHERE {where_sql}
            ORDER BY p.id DESC
            LIMIT ? OFFSET ?
            """,
            [*params, limit, offset],
        ).fetchall()

    return {
        "items": [dict(row) for row in rows],
        "total": total,
        "limit": limit,
        "offset": offset,
    }


def delete_prediction_history_admin(item_id: int) -> bool:
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM prediction_history WHERE id = ?", (item_id,))
        return cur.rowcount > 0


def update_user_profile(user_id: int, full_name: str) -> dict[str, Any]:
    clean_name = full_name.strip()
    if len(clean_name) < 2:
        raise ValueError("Nama lengkap minimal 2 karakter.")
    with get_conn() as conn:
        conn.execute("UPDATE users SET full_name = ? WHERE id = ?", (clean_name, user_id))
        row = conn.execute(
            "SELECT id, username, full_name, role FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        if row is None:
            raise LookupError("Pengguna tidak ditemukan.")
        return {
            "id": int(row["id"]),
            "username": str(row["username"]),
            "full_name": str(row["full_name"]),
            "role": str(row["role"]),
        }


def change_user_password(user_id: int, current_password: str, new_password: str) -> None:
    if len(new_password) < 6:
        raise ValueError("Password baru minimal 6 karakter.")
    with get_conn() as conn:
        row = conn.execute(
            "SELECT password_hash FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        if row is None:
            raise LookupError("Pengguna tidak ditemukan.")
        if not verify_password(current_password, str(row["password_hash"])):
            raise ValueError("Password saat ini tidak sesuai.")
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (hash_password(new_password), user_id),
        )


def create_user_by_admin(
    username: str, full_name: str, password: str, role: str = "user"
) -> dict[str, Any]:
    if role not in ("user", "admin"):
        raise ValueError("Role harus bernilai 'user' atau 'admin'.")
    clean_user = username.strip()
    clean_name = full_name.strip() or clean_user
    now_iso = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE LOWER(username) = ?", (clean_user.lower(),)
        ).fetchone()
        if existing is not None:
            raise ValueError("Username sudah terdaftar.")
        cur = conn.execute(
            """
            INSERT INTO users (username, full_name, role, password_hash, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (clean_user, clean_name, role, hash_password(password), now_iso),
        )
        return {
            "id": int(cur.lastrowid),
            "username": clean_user,
            "full_name": clean_name,
            "role": role,
            "created_at": now_iso,
            "prediction_count": 0,
            "last_prediction_at": None,
        }


def reset_user_password_by_admin(target_user_id: int, new_password: str) -> None:
    if len(new_password) < 6:
        raise ValueError("Password baru minimal 6 karakter.")
    with get_conn() as conn:
        cur = conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (hash_password(new_password), target_user_id),
        )
        if cur.rowcount == 0:
            raise LookupError("Pengguna tidak ditemukan.")

