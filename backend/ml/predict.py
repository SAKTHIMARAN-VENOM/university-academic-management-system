import pickle
import os
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
SCALER_PATH = os.path.join(os.path.dirname(__file__), "scaler.pkl")

def get_risk_prediction(attendance_percentage: float, ct1_marks: float, ct2_marks: float, assignment_marks: float, final_marks: float):
    # Features: attendance_percentage, ct1_marks, ct2_marks, assignment_marks, final_marks
    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        # Fallback multi-factor baseline logic
        risk_score = 0
        if attendance_percentage < 75: risk_score += 2
        if ct1_marks < 10: risk_score += 1
        if ct2_marks < 10: risk_score += 1
        if final_marks < 50: risk_score += 3
        
        prob = min(risk_score * 0.15, 0.95)
    else:
        with open(MODEL_PATH, "rb") as f:
            model = pickle.load(f)
        with open(SCALER_PATH, "rb") as f:
            scaler = pickle.load(f)
            
        features = np.array([[attendance_percentage, ct1_marks, ct2_marks, assignment_marks, final_marks]])
        features_scaled = scaler.transform(features)
        prob = model.predict_proba(features_scaled)[0][1] 
    
    if prob > 0.65:
        level = "High"
    elif prob > 0.40:
        level = "Medium"
    else:
        level = "Low"
        
    return {
        "risk_probability": float(prob),
        "risk_level": level
    }
