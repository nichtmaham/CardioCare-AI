
"""Validation of patient inputs for heart-risk prediction."""

REQUIRED_FIELDS = (
    "Age",
    "Sex",
    "ChestPainType",
    "RestingBP",
    "Cholesterol",
    "FastingBS",
    "RestingECG",
    "MaxHR",
    "ExerciseAngina",
    "Oldpeak",
    "ST_Slope",
)


class PredictionValidationError(ValueError):
    """Raised when submitted patient inputs are invalid."""

    def __init__(self, message, missing_fields=None):
        super().__init__(message)
        self.missing_fields = missing_fields


def validate_patient_input(data):
    """Validate and convert patient inputs into model feature values."""

    if not isinstance(data, dict):
        raise PredictionValidationError("Invalid JSON input")

    missing = [
        field
        for field in REQUIRED_FIELDS
        if field not in data or data[field] is None
    ]

    if missing:
        raise PredictionValidationError(
            "Missing required fields",
            missing_fields=missing,
        )

    try:
        features = [
            int(data["Age"]),
            int(data["Sex"]),
            int(data["ChestPainType"]),
            int(data["RestingBP"]),
            int(data["Cholesterol"]),
            int(data["FastingBS"]),
            int(data["RestingECG"]),
            int(data["MaxHR"]),
            int(data["ExerciseAngina"]),
            float(data["Oldpeak"]),
            int(data["ST_Slope"]),
        ]
    except (ValueError, TypeError, OverflowError) as exc:
        raise PredictionValidationError(
            "All fields must contain valid numeric values"
        ) from exc

    if not 1 <= features[0] <= 120:
        raise PredictionValidationError("Invalid Age")

    if features[1] not in (0, 1):
        raise PredictionValidationError("Invalid Sex")

    if features[2] not in (0, 1, 2, 3):
        raise PredictionValidationError("Invalid ChestPainType")

    if features[3] < 0 or features[4] < 0:
        raise PredictionValidationError(
            "Invalid blood pressure or cholesterol"
        )

    if features[5] not in (0, 1):
        raise PredictionValidationError("Invalid FastingBS")

    if features[6] not in (0, 1, 2):
        raise PredictionValidationError("Invalid RestingECG")

    if features[7] < 0:
        raise PredictionValidationError("Invalid MaxHR")

    if features[8] not in (0, 1):
        raise PredictionValidationError("Invalid ExerciseAngina")

    if not -2.6 <= features[9] <= 6.2:
        raise PredictionValidationError("Invalid Oldpeak")

    if features[10] not in (0, 1, 2):
        raise PredictionValidationError("Invalid ST_Slope")

    return features
