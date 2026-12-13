
"""Classify the model-estimated risk score."""


def classify_risk(score):
    """Return a risk category using CardioCare's existing thresholds."""

    if score < 25:
        return "Low"

    if score < 50:
        return "Moderate"

    if score < 75:
        return "Elevated"

    return "High"
