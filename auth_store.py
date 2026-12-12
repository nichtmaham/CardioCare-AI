"""Compatibility imports for legacy code. New implementations live under backend/."""
from backend.routes.accounts import bp
from backend.database import db
from backend.services.authentication import required
from backend.services.sessions import token_hash, issue
from backend.repositories.assessments import save

__all__ = ['bp', 'db', 'required', 'token_hash', 'issue', 'save']
