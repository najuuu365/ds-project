from flask import Flask, request, jsonify
from flask_cors import CORS

from model_loader import load_model, predict_churn

app = Flask(__name__)
CORS(app)

# load model
model, feature_columns = load_model()


@app.route("/predict", methods=["POST"])
def predict():

    data = request.json

    result = predict_churn(model, feature_columns, data)

    return jsonify(result)


if __name__ == "__main__":
    app.run(port=5000, debug=True)
    