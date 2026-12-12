"""Authentication guard for protected Flask endpoints."""
from datetime import datetime, timezone
from functools import wraps
from flask import jsonify, g
from backend.database import db
from backend.services.sessions import token_hash

def required(fn):
    @wraps(fn)
    def wrapper(*a, **kw):
        c = db()
        session = c.sessions.find_one({'token_hash': token_hash(), 'expires_at': {'$gt': datetime.now(timezone.utc)}})
        user = c.users.find_one({'_id': session['user_id']}, {'password_hash': 0}) if session else None
        if not user: return jsonify(error='Please sign in'), 401
        g.user = {'id': str(user['_id']), 'email': user['email'], 'name': user['name']}
        return fn(*a, **kw)
    return wrapper
