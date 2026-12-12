
"""MongoDB operations for user accounts."""

from datetime import datetime, timezone

from werkzeug.security import generate_password_hash

from backend.database import db


def create_user(name, email, password):
    """Create a user and return the inserted MongoDB ID."""
    document = {
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "created_at": datetime.now(timezone.utc),
    }

    return db().users.insert_one(document).inserted_id


def find_user_by_email(email):
    """Find a registered user by email address."""
    return db().users.find_one({"email": email})
