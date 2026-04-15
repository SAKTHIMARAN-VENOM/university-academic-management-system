from backend.database import SessionLocal
from backend import models
from backend.auth import get_password_hash

db = SessionLocal()
s1 = db.query(models.Student).filter(models.Student.login_id == "student1").first()

if not s1:
    print("Database is empty or missing student1. Seeding...")
    pwd = get_password_hash("student123")
    s1 = models.Student(
        login_id="student1", 
        password_hash=pwd, 
        name="Sakthi", 
        email="sakthi@email.com", 
        department="CSE"
    )
    db.add(s1)
    db.commit()
    print("student1 added successfully.")
else:
    print("student1 exists.")
    if not s1.email or not s1.name:
        s1.email = "sakthi@email.com" if not s1.email else s1.email
        s1.name = "Sakthi" if not s1.name else s1.name
        db.commit()
        print("Updated missing fields for student1.")

db.close()
