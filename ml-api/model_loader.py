import pickle
import pandas as pd

def load_model():
    with open('../ml-model/churn_model.pkl', 'rb') as f:
        model = pickle.load(f)

    with open('../ml-model/label_encoders.pkl', 'rb') as f:
        encoders = pickle.load(f)

    return model, encoders

def predict_churn(model, encoders, data):

    df = pd.DataFrame([data])

    df = df.drop(columns=['customerID'], errors='ignore')


    for col, encoder in encoders.items():
        if col in df.columns:
            df[col] = df[col].apply(
                lambda x: encoder.transform([x])[0] if x in encoder.classes_ else -1
            )

  
    numeric_cols = ['tenure', 'MonthlyCharges', 'TotalCharges', 'SeniorCitizen']
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce')

 
    df = df.fillna(0)

  
    df = df.reindex(columns=model.feature_names_in_, fill_value=0)

    prediction = model.predict(df)[0]
    probability = model.predict_proba(df)[0][1]

    return {
        "churn": bool(prediction),
        "probability": float(probability),
        "risk": "High" if probability > 0.7 else "Medium" if probability > 0.4 else "Low"
    }