
"""Account and session HTTP endpoints."""

from flask import Blueprint, request, jsonify, g
from pymongo.errors import PyMongoError

from backend.database import db
from backend.routes.history import history_bp
from backend.services.authentication import required
from backend.services.sessions import token_hash
from backend.services.account_service import (
    register_account,
    authenticate_account,
    AccountValidationError,
    AccountAlreadyExistsError,
    InvalidCredentialsError,
)


bp = Blueprint("accounts", __name__)

# Register history routes under the existing accounts blueprint.
# This preserves registration through app.register_blueprint(bp).
bp.register_blueprint(history_bp)


@bp.app_errorhandler(PyMongoError)
@bp.app_errorhandler(RuntimeError)
def unavailable(exc):
    """Return a controlled error when database access fails."""

    return jsonify(
        error=(
            "Database unavailable. "
            "Check backend configuration and connectivity."
        )
    ), 503


@bp.post("/api/signup")
def signup():
    """Register a new account."""

    try:
        result = register_account(
            request.get_json(silent=True)
        )

        return jsonify(result), 201

    except AccountValidationError as exc:
        return jsonify(error=str(exc)), 400

    except AccountAlreadyExistsError as exc:
        return jsonify(error=str(exc)), 409


@bp.post("/api/login")
def login():
    """Authenticate a registered user."""

    try:
        result = authenticate_account(
            request.get_json(silent=True)
        )

        return jsonify(result), 200

    except InvalidCredentialsError as exc:
        return jsonify(error=str(exc)), 401


@bp.post("/api/logout")
@required
def logout():
    """Invalidate the active user session."""

    db().sessions.delete_one({
        "token_hash": token_hash()
    })

    return jsonify(ok=True), 200


@bp.get("/api/me")
@required
def me():
    """Return the currently authenticated user."""

    return jsonify(g.user), 200
