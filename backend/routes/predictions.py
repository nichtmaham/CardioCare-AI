"""Authenticated prediction HTTP endpoint."""
from flask import Blueprint, request, jsonify
from backend.services.authentication import required
from backend.repositories.assessments import save
from backend.services.model import get_model

prediction_bp = Blueprint('predictions', __name__)

@prediction_bp.route('/api/predict', methods=['POST'])
@required
def predict():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON input"}), 400

        required_fields = [
            'Age', 'Sex', 'ChestPainType', 'RestingBP',
            'Cholesterol', 'FastingBS', 'RestingECG',
            'MaxHR', 'ExerciseAngina', 'Oldpeak', 'ST_Slope'
        ]

        # Check for missing fields
        missing_fields = [
            field for field in required_fields
            if field not in data or data[field] is None
        ]

        if missing_fields:
            return jsonify({
                "error": "Missing required fields",
                "missing_fields": missing_fields
            }), 400

        # Convert input values
        features = [
            int(data['Age']),
            int(data['Sex']),
            int(data['ChestPainType']),
            int(data['RestingBP']),
            int(data['Cholesterol']),
            int(data['FastingBS']),
            int(data['RestingECG']),
            int(data['MaxHR']),
            int(data['ExerciseAngina']),
            float(data['Oldpeak']),
            int(data['ST_Slope'])
        ]

        # Validate numeric ranges
        if not (1 <= features[0] <= 120):
            return jsonify({"error": "Invalid Age"}), 400

        if features[1] not in [0, 1]:
            return jsonify({"error": "Invalid Sex"}), 400

        if features[2] not in [0, 1, 2, 3]:
            return jsonify({"error": "Invalid ChestPainType"}), 400

        if features[3] < 0 or features[4] < 0:
            return jsonify({"error": "Invalid blood pressure or cholesterol"}), 400

        if features[5] not in [0, 1]:
            return jsonify({"error": "Invalid FastingBS"}), 400

        if features[6] not in [0, 1, 2]:
            return jsonify({"error": "Invalid RestingECG"}), 400

        if features[7] < 0:
            return jsonify({"error": "Invalid MaxHR"}), 400

        if features[8] not in [0, 1]:
            return jsonify({"error": "Invalid ExerciseAngina"}), 400

        if not (-2.6 <= features[9] <= 6.2):
            return jsonify({"error": "Invalid Oldpeak"}), 400

        if features[10] not in [0, 1, 2]:
            return jsonify({"error": "Invalid ST_Slope"}), 400

        # Generate prediction
        # UI ordering differs from alphabetical LabelEncoder training ordering.
        encoded = features.copy()
        encoded[2] = [3, 1, 2, 0][features[2]]  # TA, ATA, NAP, ASY
        encoded[5] = features[5]
        encoded[6] = [1, 2, 0][features[6]]  # Normal, ST, LVH
        encoded[10] = [2, 1, 0][features[10]]  # Up, Flat, Down
        import pandas as pd
        input_data = pd.DataFrame([encoded], columns=required_fields)
        prediction = get_model().predict(input_data)
        is_risk = int(prediction[0]) == 1

        score = round(float(get_model().predict_proba(input_data)[0][list(get_model().classes_).index(1)]) * 100, 1)
        band = 'Low' if score < 25 else 'Moderate' if score < 50 else 'Elevated' if score < 75 else 'High'
        result = dict(
            prediction=int(prediction[0]),
            result_text=f'{score:g}% model-estimated score — {band}',
            score=score,
            band=band,
            features=features
        )

        result.update(
            save(dict(zip(required_fields, features)), result)
        )
        return jsonify(result), 200

    except (ValueError, TypeError, OverflowError):
        return jsonify({
            "error": "All fields must contain valid numeric values"
        }), 400

    except Exception:
        return jsonify({
            "error": "An internal prediction error occurred"
        }), 500
