from backend.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    conn.execute(text("ALTER TABLE students ADD COLUMN IF NOT EXISTS email VARCHAR"))
    conn.commit()

print("Migration successful")
