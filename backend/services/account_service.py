
"""Business logic for account registration and login."""

from pymongo.errors import DuplicateKeyError
from werkzeug.security import check_password_hash

from backend.database import db
from backend.repositories.users import (
    create_user,
    find_user_by_email,
)
from backend.services.sessions import issue


class AccountValidationError(ValueError):
    """Raised when account registration data is invalid."""


class AccountAlreadyExistsError(Exception):
    """Raised when an email address is already registered."""


class InvalidCredentialsError(Exception):
    """Raised when login credentials are incorrect."""


def register_account(data):
    """Validate registration data, create user and issue a token."""

    data = data if isinstance(data, dict) else {}

    email = str(data.get("email", "")).strip().lower()
    name = str(data.get("name", "")).strip()
    password = str(data.get("password", ""))

    if (
        not name
        or len(name) > 100
        or "@" not in email
        or len(email) > 254
        or not 8 <= len(password) <= 128
    ):
        raise AccountValidationError(
            "Enter a name, valid email and password "
            "of 8-128 characters"
        )

    try:
        user_id = create_user(name, email, password)
    except DuplicateKeyError as exc:
        raise AccountAlreadyExistsError(
            "Account already exists"
        ) from exc

    return {"token": issue(db(), user_id)}


def authenticate_account(data):
    """Verify credentials and return a new session token."""

    data = data if isinstance(data, dict) else {}

    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    user = find_user_by_email(email)

    if not user or not check_password_hash(
        user["password_hash"], password
    ):
        raise InvalidCredentialsError(
            "Invalid email or password"
        )

    return {"token": issue(db(), user["_id"])}
