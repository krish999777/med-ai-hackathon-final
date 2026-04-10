from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import joblib
import numpy as np
import os

app = FastAPI(title="Multi-Disease AI Diagnostic Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Models (With fallbacks for the initial run)
DIR = os.path.dirname(__file__)
try:
    model = joblib.load(os.path.join(DIR, "symptom_model.pkl"))
    le = joblib.load(os.path.join(DIR, "label_encoder.pkl"))
    symptoms_list = joblib.load(os.path.join(DIR, "symptoms_list.pkl"))
    print("✅ Full Symptom Model Loaded")
except Exception as e:
    print(f"⚠️ Could not load symptom model (Run train_symptom_model.py first): {e}")
    model = None

class PredictionRequest(BaseModel):
    age: float
    bmi: float
    symptoms: List[str]

@app.post("/predict")
def predict(data: PredictionRequest):
    if not model:
        return {
            "riskScore": 0.5,
            "predictedDisease": "Model training required. Please run train_symptom_model.py",
            "confidence": 0
        }

    # Prepare Input Vector
    # [Age, BMI, Symptom1, Symptom2, ...]
    input_vector = [data.age, data.bmi]
    user_symptoms = [s.strip() for s in data.symptoms]
    
    for s in symptoms_list:
        input_vector.append(1 if s in user_symptoms else 0)
    
    # Predict
    X = np.array([input_vector])
    encoded_pred = model.predict(X)[0]
    probs = model.predict_proba(X)[0]
    
    diagnosis = str(le.inverse_transform([encoded_pred])[0])
    confidence = float(np.max(probs))
    
    # Map to frontend structure
    return {
        "riskScore": confidence * 0.8 if diagnosis != "Healthy / Baseline" else 0.1,
        "predictedDisease": diagnosis,
        "confidence": round(confidence * 100, 1)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)