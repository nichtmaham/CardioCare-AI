"""Account, session, and history HTTP endpoints."""
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import DESCENDING
from pymongo.errors import DuplicateKeyError, PyMongoError
from bson import ObjectId
from backend.database import db
from backend.services.sessions import token_hash, issue
from backend.services.authentication import required

bp = Blueprint('accounts', __name__)

@bp.app_errorhandler(PyMongoError)
@bp.app_errorhandler(RuntimeError)
def unavailable(exc):
    return jsonify(error='Database unavailable. Check backend configuration and connectivity.'), 503

@bp.post('/api/signup')
def signup():
    d = request.get_json(silent=True) or {}
    email = str(d.get('email','')).strip().lower(); name = str(d.get('name','')).strip(); pw = str(d.get('password',''))
    if not name or len(name)>100 or '@' not in email or len(email)>254 or not 8<=len(pw)<=128:
        return jsonify(error='Enter a name, valid email and password of 8–128 characters'),400
    c = db()
    try:
        uid = c.users.insert_one({'email':email,'name':name,'password_hash':generate_password_hash(pw),'created_at':datetime.now(timezone.utc)}).inserted_id
    except DuplicateKeyError:
        return jsonify(error='Account already exists'),409
    return jsonify(token=issue(c,uid)),201

@bp.post('/api/login')
def login():
    d = request.get_json(silent=True) or {}
    c = db()
    user = c.users.find_one({'email':str(d.get('email','')).strip().lower()})
    if not user or not check_password_hash(user['password_hash'],str(d.get('password',''))):
        return jsonify(error='Invalid email or password'),401
    return jsonify(token=issue(c,user['_id']))

@bp.post('/api/logout')
@required
def logout():
    db().sessions.delete_one({'token_hash':token_hash()})
    return jsonify(ok=True)

@bp.get('/api/me')
@required
def me(): return jsonify(g.user)

@bp.get('/api/history')
@required
def history():
    rows = db().assessments.find({'user_id':ObjectId(g.user['id'])}).sort([('created_at',DESCENDING),('_id',DESCENDING)])
    return jsonify([{'id':str(r['_id']),'date':r['created_at'].isoformat(),'input':r['input'],'result':r['result']} for r in rows])

@bp.delete('/api/history')
@required
def clear():
    db().assessments.delete_many({'user_id':ObjectId(g.user['id'])})
    return jsonify(ok=True)
