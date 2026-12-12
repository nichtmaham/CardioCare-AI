"""Token generation and hashing; does not handle HTTP responses."""
import hashlib
import secrets
from datetime import datetime, timezone, timedelta
from flask import request

def token_hash():
    return hashlib.sha256(request.headers.get('Authorization','').removeprefix('Bearer ').encode()).hexdigest()

def issue(c, uid):
    t = secrets.token_urlsafe(32)
    c.sessions.insert_one({'token_hash': hashlib.sha256(t.encode()).hexdigest(), 'user_id': uid, 'expires_at': datetime.now(timezone.utc)+timedelta(days=1)})
    return t
