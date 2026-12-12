
"""Authenticated prediction HTTP endpoint."""

from flask import Blueprint, request, jsonify, current_app

from backend.services.authentication import required
from backend.services.prediction_validation import (
    PredictionValidationError,
    REQUIRED_FIELDS,
)
from backend.services.prediction_service import generate_prediction
from backend.repositories.assessments import save


prediction_bp = Blueprint("predictions", __name__)


@prediction_bp.route("/api/predict", methods=["POST"])
@required
def predict():
    """Accept patient inputs, predict risk, and save the assessment."""

    try:
        patient_data = request.get_json(silent=True)

        result = generate_prediction(patient_data)

        original_input = dict(
            zip(REQUIRED_FIELDS, result["features"])
        )

        saved_assessment = save(original_input, result)

        result.update(saved_assessment)

        return jsonify(result), 200

    except PredictionValidationError as exc:
        response = {"error": str(exc)}

        if exc.missing_fields is not None:
            response["missing_fields"] = exc.missing_fields

        return jsonify(response), 400

    except (ValueError, TypeError, OverflowError):
        return jsonify({
            "error": "All fields must contain valid numeric values"
        }), 400

    except Exception:
        current_app.logger.exception(
            "Unexpected error during heart-risk prediction"
        )

        return jsonify({
            "error": "An internal prediction error occurred"
        }), 500
