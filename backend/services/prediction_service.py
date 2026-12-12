
"""Heart-risk prediction business logic."""

import pandas as pd

from backend.services.model import get_model
from backend.services.prediction_validation import (
    REQUIRED_FIELDS,
    validate_patient_input,
)
from backend.services.risk_classifier import classify_risk


def encode_features(features):
    """Convert UI category values to model-training category values."""

    encoded = features.copy()

    # Chest pain: Typical, Atypical, Non-anginal, Asymptomatic
    encoded[2] = [3, 1, 2, 0][features[2]]

    # Fasting blood sugar uses the same numeric encoding.
    encoded[5] = features[5]

    # Resting ECG: Normal, ST abnormality, LV hypertrophy
    encoded[6] = [1, 2, 0][features[6]]

    # ST slope: Upsloping, Flat, Downsloping
    encoded[10] = [2, 1, 0][features[10]]

    return encoded


def generate_prediction(patient_data):
    """Validate inputs and return the model prediction result."""

    features = validate_patient_input(patient_data)
    encoded = encode_features(features)

    model_input = pd.DataFrame(
        [encoded],
        columns=REQUIRED_FIELDS,
    )

    model = get_model()

    prediction = int(model.predict(model_input)[0])

    # Find the probability column corresponding to class 1.
    risk_class_index = list(model.classes_).index(1)

    score = round(
        float(
            model.predict_proba(model_input)[0][risk_class_index]
        ) * 100,
        1,
    )

    band = classify_risk(score)

    return {
        "prediction": prediction,
        "result_text": (
            f"{score:g}% model-estimated score — {band}"
        ),
        "score": score,
        "band": band,
        "features": features,
    }
