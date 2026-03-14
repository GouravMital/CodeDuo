import sqlite3
import os

# Check if database file exists
db_path = "app/data/finance_studio.db"
print(f"Database path: {db_path}")
print(f"File exists: {os.path.exists(db_path)}")

if os.path.exists(db_path):
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Get tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = cursor.fetchall()
        print(f"Tables: {[table[0] for table in tables]}")
        
        # Check if progress_events table exists
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='progress_events'")
        progress_table = cursor.fetchone()
        print(f"Progress events table exists: {progress_table is not None}")
        
        conn.close()
    except Exception as e:
        print(f"Database error: {e}")
else:
    print("Database file does not exist")