import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import os

# 1. Define the SYMPTOMS (Aligned with HealthForm.jsx)
SYMPTOMS = [
    'Fatigue', 'Headache', 'Dizziness', 'Chest Pain', 'Shortness of Breath',
    'Frequent Urination', 'Excessive Thirst', 'Blurred Vision', 'Slow Healing',
    'Nosebleed', 'Pale Skin', 'Weakness', 'Palpitations', 'Swollen Legs',
    'Cough', 'Fever', 'Sore Throat', 'Runny Nose'
]

# 2. Define the Disease Knowledge Base
DISEASE_RULES = {
    'Type 2 Diabetes': ['Frequent Urination', 'Excessive Thirst', 'Fatigue', 'Blurred Vision', 'Slow Healing'],
    'Hypertension': ['Headache', 'Dizziness', 'Chest Pain', 'Shortness of Breath', 'Nosebleed'],
    'Anemia': ['Fatigue', 'Pale Skin', 'Weakness', 'Shortness of Breath', 'Dizziness'],
    'Cardiovascular Disease': ['Chest Pain', 'Shortness of Breath', 'Fatigue', 'Palpitations', 'Swollen Legs'],
    'Respiratory Infection': ['Cough', 'Fever', 'Sore Throat', 'Runny Nose', 'Fatigue'],
    'Malaria': ['Fever', 'Weakness', 'Fatigue', 'Palpitations', 'Dizziness'],
    'Typhoid': ['Fever', 'Weakness', 'Fatigue', 'Headache', 'Dizziness'],
    'Asthma': ['Shortness of Breath', 'Cough', 'Fatigue', 'Dizziness'],
    'Healthy / Baseline': []
}

def generate_medical_dataset(n_samples=5000):
    data = []
    diseases = list(DISEASE_RULES.keys())
    
    for _ in range(n_samples):
        # Pick a disease
        disease = np.random.choice(diseases)
        key_symptoms = DISEASE_RULES[disease]
        
        # Demographic signals
        age = np.random.randint(18, 90)
        # BMI: If diabetes/heart/hypertension, slightly higher BMI bias
        bmi_base = 28 if disease in ['Type 2 Diabetes', 'Cardiovascular Disease', 'Hypertension'] else 22
        bmi = bmi_base + np.random.normal(0, 4)
        bmi = max(15, min(50, bmi))
        
        row = {'Age': age, 'BMI': bmi}
        
        for s in SYMPTOMS:
            # 90% chance of key symptom if disease matches
            # 5% chance of noise symptom 
            prob = 0.90 if s in key_symptoms else 0.05
            row[s] = 1 if np.random.random() < prob else 0
            
        row['Disease'] = disease
        data.append(row)
        
    return pd.DataFrame(data)

def train():
    print("🚀 Generating synthetic medical dataset for multi-disease classifier...")
    df = generate_medical_dataset()
    
    X = df[['Age', 'BMI'] + SYMPTOMS]
    y = df['Disease']
    
    # Encode labels
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    
    # Train Model
    print(f"🧠 Training RandomForest on {len(df)} samples...")
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y_encoded)
    
    # Save Model components to ml_model/
    print("💾 Exporting models to ml_model/...")
    joblib.dump(model, 'symptom_model.pkl')
    joblib.dump(le, 'label_encoder.pkl')
    joblib.dump(SYMPTOMS, 'symptoms_list.pkl')
    
    print("✅ Training Complete!")
    print(f"Diseases covered: {', '.join(le.classes_)}")

if __name__ == "__main__":
    train()
