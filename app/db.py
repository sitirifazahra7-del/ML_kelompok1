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
    override = os.environ.get("ULASMODE_DB_PATH")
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

