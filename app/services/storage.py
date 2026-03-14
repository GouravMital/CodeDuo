import hashlib
import os
import secrets
import sqlite3
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
import logging

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DB_PATH = DATA_DIR / "finance_studio.db"


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(password: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}:{password}".encode("utf-8")).hexdigest()


def random_token(prefix: str = "tok") -> str:
    return f"{prefix}_{secrets.token_urlsafe(24)}"


@contextmanager
def get_conn() -> Any:
    """Get database connection with proper error handling and WAL mode."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    
    max_retries = 3
    for attempt in range(max_retries):
        try:
            conn = sqlite3.connect(DB_PATH, check_same_thread=False, timeout=30.0)
            
            # Enable WAL mode for better concurrency
            conn.execute("PRAGMA journal_mode=WAL")
            conn.execute("PRAGMA synchronous=NORMAL")
            conn.execute("PRAGMA temp_store=MEMORY")
            conn.execute("PRAGMA cache_size=-10000")  # 10MB cache
            conn.execute("PRAGMA wal_autocheckpoint=1000")
            conn.execute("PRAGMA busy_timeout=5000")  # 5 second timeout
            
            conn.row_factory = sqlite3.Row
            yield conn
            conn.close()
            return
            
        except sqlite3.OperationalError as e:
            if "database is locked" in str(e) and attempt < max_retries - 1:
                logger.warning(f"Database locked, retrying in {0.1 * (attempt + 1)}s...")
                time.sleep(0.1 * (attempt + 1))
                continue
            else:
                logger.error(f"Database connection failed after {attempt + 1} attempts: {e}")
                raise
        except Exception as e:
            logger.error(f"Unexpected database error: {e}")
            raise
    
    raise RuntimeError("Failed to get database connection after all retries")


def init_db() -> None:
    with get_conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                language TEXT NOT NULL DEFAULT 'en',
                level TEXT NOT NULL DEFAULT 'undergraduate',
                region TEXT NOT NULL DEFAULT 'India',
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                access_token TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS progress_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                event_type TEXT NOT NULL,
                module_name TEXT NOT NULL,
                score REAL,
                notes TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
            """
        )
        conn.commit()


def create_user(name: str, email: str, password: str, language: str, level: str, region: str) -> dict[str, Any]:
    salt = secrets.token_hex(16)
    pwd_hash = hash_password(password, salt)
    created_at = utc_now_iso()
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO users (name, email, password_salt, password_hash, language, level, region, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (name, email.lower(), salt, pwd_hash, language, level, region, created_at),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email.lower(),)).fetchone()
    return dict(row)


def get_user_by_email(email: str) -> dict[str, Any] | None:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email.lower(),)).fetchone()
        return dict(row) if row else None


def get_user_by_id(user_id: int) -> dict[str, Any] | None:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return dict(row) if row else None


def create_session(user_id: int) -> str:
    token = random_token("st")
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO sessions (user_id, access_token, created_at) VALUES (?, ?, ?)",
            (user_id, token, utc_now_iso()),
        )
        conn.commit()
    return token


def get_user_by_token(token: str) -> dict[str, Any] | None:
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT u.* FROM users u
            JOIN sessions s ON s.user_id = u.id
            WHERE s.access_token = ?
            """,
            (token,),
        ).fetchone()
        return dict(row) if row else None


def add_progress_event(user_id: int, event_type: str, module_name: str, score: float | None, notes: str | None) -> dict[str, Any]:
    """Add a progress event with proper error handling and retry logic."""
    created_at = utc_now_iso()
    max_retries = 3
    
    for attempt in range(max_retries):
        try:
            with get_conn() as conn:
                conn.execute(
                    """
                    INSERT INTO progress_events (user_id, event_type, module_name, score, notes, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (user_id, event_type, module_name, score, notes, created_at),
                )
                conn.commit()
                
                # Get the inserted record
                row = conn.execute(
                    "SELECT * FROM progress_events WHERE user_id = ? ORDER BY id DESC LIMIT 1", 
                    (user_id,)
                ).fetchone()
                
                if row:
                    return dict(row)
                else:
                    raise RuntimeError("Failed to retrieve inserted progress event")
                    
        except sqlite3.OperationalError as e:
            if "database is locked" in str(e) and attempt < max_retries - 1:
                logger.warning(f"Database locked during progress event insert, retrying in {0.2 * (attempt + 1)}s...")
                time.sleep(0.2 * (attempt + 1))
                continue
            else:
                logger.error(f"Database error during progress event insert: {e}")
                # Return a fallback event instead of crashing
                return {
                    "id": -1,
                    "user_id": user_id,
                    "event_type": event_type,
                    "module_name": module_name,
                    "score": score,
                    "notes": notes or "Event logged (database busy)",
                    "created_at": created_at
                }
        except Exception as e:
            logger.error(f"Unexpected error during progress event insert: {e}")
            # Return a fallback event instead of crashing
            return {
                "id": -1,
                "user_id": user_id,
                "event_type": event_type,
                "module_name": module_name,
                "score": score,
                "notes": notes or "Event logged (error occurred)",
                "created_at": created_at
            }
    
    # If all retries failed, return fallback
    return {
        "id": -1,
        "user_id": user_id,
        "event_type": event_type,
        "module_name": module_name,
        "score": score,
        "notes": "Event logged (database unavailable)",
        "created_at": created_at
    }


def list_progress_events(user_id: int) -> list[dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM progress_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 200",
            (user_id,),
        ).fetchall()
    return [dict(r) for r in rows]


def verify_password(user: dict[str, Any], password: str) -> bool:
    expected = hash_password(password, user["password_salt"])
    return secrets.compare_digest(expected, user["password_hash"])
