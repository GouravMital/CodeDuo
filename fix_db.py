import sqlite3
import os
from pathlib import Path

# Comprehensive database fix script
def fix_database():
    db_path = "app/data/finance_studio.db"
    
    # Backup existing database
    if os.path.exists(db_path):
        backup_path = db_path + ".backup"
        import shutil
        shutil.copy2(db_path, backup_path)
        print(f"Backed up database to {backup_path}")
    
    # Create fresh database with proper configuration
    try:
        # Remove corrupted database if exists
        if os.path.exists(db_path):
            os.remove(db_path)
            print("Removed corrupted database")
        
        # Create new database with WAL mode and proper settings
        conn = sqlite3.connect(db_path, isolation_level=None)  # Auto-commit mode
        
        # Enable WAL mode for better concurrency
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        conn.execute("PRAGMA temp_store=MEMORY")
        conn.execute("PRAGMA cache_size=-10000")  # 10MB cache
        conn.execute("PRAGMA wal_autocheckpoint=1000")
        
        # Create tables with proper schema
        conn.execute("""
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
        """)
        
        conn.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                access_token TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
        """)
        
        conn.execute("""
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
        """)
        
        # Create indexes for better performance
        conn.execute("CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(access_token)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_progress_user_id ON progress_events(user_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_progress_created ON progress_events(created_at)")
        
        conn.close()
        print("Database created successfully with WAL mode and proper indexes")
        
    except Exception as e:
        print(f"Database creation error: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = fix_database()
    if success:
        print("✅ Database fixed successfully!")
    else:
        print("❌ Database fix failed!")