
"""Authenticated assessment history HTTP endpoints."""

from flask import Blueprint, jsonify, g

from backend.services.authentication import required
from backend.repositories.assessment_history import (
    get_user_history,
    clear_user_history,
)


history_bp = Blueprint("history", __name__)


@history_bp.get("/api/history")
@required
def history():
    """Return the signed-in user's saved assessments."""

    records = get_user_history(g.user["id"])

    return jsonify(records), 200


@history_bp.delete("/api/history")
@required
def clear():
    """Delete the signed-in user's saved assessments."""

    clear_user_history(g.user["id"])

    return jsonify(ok=True), 200
