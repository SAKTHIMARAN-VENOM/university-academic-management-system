import pandas as pd
from sklearn.linear_model import LogisticRegression
import pickle
import os
import sys

# Append the project root or backend to sys.path so we can import from database and crud
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database import SessionLocal
from backend import crud

def train_model():
    db = SessionLocal()
    # Risk definition: Avg marks < 50 OR more than 2 failed subjects
    stats = crud.get_all_student_stats(db)
    
    if not stats or len(stats) < 5:
        print("Not enough data in DB. using synthetic data for training.")
        data = {
            "average_marks": [80, 45, 60, 30, 90, 40, 70, 20, 85, 48],
            "failed_subjects": [0, 1, 0, 3, 0, 2, 0, 4, 0, 1]
        }
        df = pd.DataFrame(data)
    else:
        df = pd.DataFrame([{
            "average_marks": s["average_marks"],
            "failed_subjects": s["failed_subjects"]
        } for s in stats])

    # Target: 1 if risk, 0 otherwise
    df["risk"] = ((df["average_marks"] < 50) | (df["failed_subjects"] > 2)).astype(int)
    
    X = df[["average_marks", "failed_subjects"]]
    y = df["risk"]
    
    model = LogisticRegression()
    model.fit(X, y)
    
    model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(model, f)
        
    print(f"Model trained and saved to {model_path}")
    db.close()

if __name__ == "__main__":
    train_model()
