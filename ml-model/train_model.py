import pandas as pd
import pickle

from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score, classification_report

from xgboost import XGBClassifier


# -------------------------
# Load dataset
# -------------------------

df = pd.read_csv("train.csv")

print("Dataset shape:", df.shape)


# -------------------------
# Data cleaning
# -------------------------

df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")

df = df.dropna()

df = df.drop(columns=["id"], errors="ignore")


# -------------------------
# Convert target
# -------------------------

df["Churn"] = df["Churn"].map({"Yes":1,"No":0})


# -------------------------
# Feature engineering
# -------------------------

df["AvgCharge"] = df["TotalCharges"] / (df["tenure"] + 1)

df["ChargeTenureProduct"] = df["MonthlyCharges"] * df["tenure"]

df["IsLongTerm"] = (df["tenure"] > 24).astype(int)


# -------------------------
# Features / target
# -------------------------

y = df["Churn"]

X = df.drop("Churn", axis=1)


# -------------------------
# Encoding
# -------------------------

X = pd.get_dummies(X, drop_first=True)


# -------------------------
# Train / test split
# -------------------------

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# -------------------------
# Model
# -------------------------

model = XGBClassifier(
    n_estimators=900,
    learning_rate=0.02,
    max_depth=6,
    min_child_weight=2,
    subsample=0.85,
    colsample_bytree=0.85,
    gamma=0.15,
    reg_lambda=1.5,
    eval_metric="logloss",
    random_state=42
)


# -------------------------
# Train
# -------------------------

model.fit(X_train, y_train)


# -------------------------
# Evaluation
# -------------------------

pred = model.predict(X_test)

accuracy = accuracy_score(y_test, pred)

roc = roc_auc_score(y_test, model.predict_proba(X_test)[:,1])

print("\nAccuracy:", accuracy)

print("ROC-AUC:", roc)

print("\nClassification Report:\n")

print(classification_report(y_test, pred))


# -------------------------
# Save artifacts
# -------------------------

pickle.dump(model, open("churn_model.pkl","wb"))

pickle.dump(X.columns.tolist(), open("feature_columns.pkl","wb"))

print("\nModel artifacts saved.")   