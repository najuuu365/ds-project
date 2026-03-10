import pickle
import pandas as pd
import os

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(os.path.dirname(BASE_DIR), "ml-model")


def load_model():

    model = pickle.load(open(os.path.join(MODEL_DIR, "churn_model.pkl"), "rb"))

    feature_columns = pickle.load(open(os.path.join(MODEL_DIR, "feature_columns.pkl"), "rb"))

    return model, feature_columns


# -------------------------
# Input Validation
# -------------------------

def validate_input(data):

    if "tenure" in data:
        if data["tenure"] < 0 or data["tenure"] > 72:
            return "tenure must be between 0 and 72 months"

    if "MonthlyCharges" in data:
        if data["MonthlyCharges"] < 0 or data["MonthlyCharges"] > 200:
            return "MonthlyCharges must be between 0 and 200"

    if "TotalCharges" in data:
        if data["TotalCharges"] < 0 or data["TotalCharges"] > 10000:
            return "TotalCharges must be between 0 and 10000"

    return None


# -------------------------
# Input Sanitization
# -------------------------

def sanitize_input(data):

    allowed_fields = [
        "gender",
        "SeniorCitizen",
        "Partner",
        "Dependents",
        "tenure",
        "PhoneService",
        "MultipleLines",
        "InternetService",
        "OnlineSecurity",
        "OnlineBackup",
        "DeviceProtection",
        "TechSupport",
        "StreamingTV",
        "StreamingMovies",
        "Contract",
        "PaperlessBilling",
        "PaymentMethod",
        "MonthlyCharges",
        "TotalCharges",
        "id",
        "customerID"
    ]

    return {k: v for k, v in data.items() if k in allowed_fields}


def predict_churn(model, feature_columns, data):

    # sanitize request (removes unknown fields)
    data = sanitize_input(data)

    # validate numeric ranges
    error = validate_input(data)

    if error:
        return {"error": error}

    df = pd.DataFrame([data])

    df = df.drop(columns=["id"], errors="ignore")

    # -------------------------
    # Feature engineering
    # -------------------------

    if "TotalCharges" in df and "tenure" in df:
        df["AvgCharge"] = df["TotalCharges"] / (df["tenure"] + 1)

    if "MonthlyCharges" in df and "tenure" in df:
        df["ChargeTenureProduct"] = df["MonthlyCharges"] * df["tenure"]

    if "tenure" in df:
        df["IsLongTerm"] = (df["tenure"] > 24).astype(int)

    # -------------------------
    # Encoding
    # -------------------------

    df = pd.get_dummies(df)

    df = df.reindex(columns=feature_columns, fill_value=0)

    prediction = model.predict(df)[0]

    probability = model.predict_proba(df)[0][1]

    return {
        "churn": bool(prediction),
        "probability": float(probability),
        "risk": "High" if probability > 0.7 else "Medium" if probability > 0.4 else "Low"
    }