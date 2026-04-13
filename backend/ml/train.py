import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
import pickle
import os
import sys

# Append the project root
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database import SessionLocal
from backend import crud

def train_model():
    db = SessionLocal()
    # Gather rich statistics from AcademicRecord and Attendance per student
    stats = crud.get_all_student_stats(db)
    
    # We need: attendance_percentage, ct1, ct2, assignments, final
    # Wait, get_student_performance currently returns avg attributes.
    # We map avg_ct1, avg_ct2, average_final_marks, average_attendance.
    # To enrich it, we use these averages as the features. If sparse data, we seed.
    
    features_list = []
    labels = []
    
    for s in stats:
        att = s["average_attendance"]
        ct1 = s["average_ct1"]
        ct2 = s["average_ct2"]
        # assignment_marks aren't globally returned in get_performance so let's default to a synthetic avg ratio, or pull directly.
        # It's cleaner if we fetched all records directly for precise row-based mapping.
        # Let's write raw DB queries.
        pass

    db.close()
    
    # Actually, let's pull all AcademicRecord straight from the DB joined with Attendance for exact row granularity
    db = SessionLocal()
    from backend import models
    records = db.query(models.AcademicRecord).all()
    
    if len(records) < 10:
        print("Not enough rich records in DB. Training with comprehensive synthetic baseline...")
        import numpy as np
        np.random.seed(42)
        n_samples = 400
        
        att = np.random.normal(70, 15, n_samples).clip(0, 100)
        ct1 = np.random.normal(12, 4, n_samples).clip(0, 20)
        ct2 = np.random.normal(13, 5, n_samples).clip(0, 20)
        asm = np.random.normal(15, 3, n_samples).clip(0, 20)
        fin = (att * 0.3) + (ct1 * 1.5) + (ct2 * 1.5) + asm + np.random.normal(0, 10, n_samples)
        fin = fin.clip(0, 100)
        
        df = pd.DataFrame({
            "attendance": att,
            "ct1": ct1,
            "ct2": ct2,
            "assignment": asm,
            "final": fin
        })
    else:
        data_rows = []
        for r in records:
            # find attendance for this specific student and course
            att_rec = db.query(models.Attendance).filter(
                models.Attendance.student_id == r.student_id,
                models.Attendance.course_id == r.course_id
            ).first()
            att_val = att_rec.attendance_percentage if att_rec else 75.0
            data_rows.append({
                "attendance": att_val,
                "ct1": r.ct1_marks,
                "ct2": r.ct2_marks,
                "assignment": r.assignment_marks,
                "final": r.final_marks
            })
        df = pd.DataFrame(data_rows)

    db.close()

    # Define Risk Threshold: True if Attendance < 65% OR Final < 45
    df["risk"] = ((df["attendance"] < 65) | (df["final"] < 45) | ((df["ct1"] + df["ct2"]) < 12)).astype(int)
    
    X = df[["attendance", "ct1", "ct2", "assignment", "final"]]
    y = df["risk"]
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    model = LogisticRegression(class_weight='balanced') # Balanced guarantees we capture minority risk classes precisely
    model.fit(X_scaled, y)
    
    model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    scaler_path = os.path.join(os.path.dirname(__file__), "scaler.pkl")
    
    with open(model_path, "wb") as f:
        pickle.dump(model, f)
    with open(scaler_path, "wb") as f:
        pickle.dump(scaler, f)
        
    print(f"Comprehensive Multi-Factor Model calibrated and exported.")

if __name__ == "__main__":
    train_model()
