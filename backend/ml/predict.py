import pickle
import os
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

def get_risk_prediction(average_marks: float, failed_subjects: int):
    if not os.path.exists(MODEL_PATH):
        # Fallback if model not trained yet
        is_risk = average_marks < 50 or failed_subjects > 2
        return {
            "risk_probability": 0.9 if is_risk else 0.1,
            "risk_level": "High" if is_risk else "Low"
        }
        
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
        
    features = np.array([[average_marks, failed_subjects]])
    prob = model.predict_proba(features)[0][1] # Probability of class 1 (risk)
    
    if prob > 0.7:
        level = "High"
    elif prob > 0.4:
        level = "Medium"
    else:
        level = "Low"
        
    return {
        "risk_probability": float(prob),
        "risk_level": level
    }
