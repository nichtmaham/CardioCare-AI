import os, secrets, hashlib
from datetime import datetime, timezone, timedelta
from pathlib import Path
from functools import wraps, lru_cache
from flask import Blueprint, request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient, DESCENDING
from pymongo.errors import DuplicateKeyError, PyMongoError
from bson import ObjectId
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name('.env'))
bp = Blueprint('accounts', __name__)

@lru_cache(maxsize=1)
def db():
    uri = os.environ.get('MONGODB_URI')
    if not uri:
        raise RuntimeError('Set MONGODB_URI in the backend .env file')
    client = MongoClient(uri, serverSelectionTimeoutMS=5000, tz_aware=True)
    database = client[os.environ.get('MONGODB_DB', 'cardiocare')]
    database.users.create_index('email', unique=True)
    database.sessions.create_index('token_hash', unique=True)
    database.sessions.create_index('expires_at', expireAfterSeconds=0)
    database.assessments.create_index([('user_id', 1), ('created_at', DESCENDING)])
    return database

def token_hash():
    return hashlib.sha256(request.headers.get('Authorization','').removeprefix('Bearer ').encode()).hexdigest()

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

def issue(c, uid):
    t = secrets.token_urlsafe(32)
    c.sessions.insert_one({'token_hash': hashlib.sha256(t.encode()).hexdigest(), 'user_id': uid, 'expires_at': datetime.now(timezone.utc)+timedelta(days=1)})
    return t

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

def save(inputs,result):
    date=datetime.now(timezone.utc)
    aid=db().assessments.insert_one({'user_id':ObjectId(g.user['id']),'created_at':date,'input':inputs,'result':dict(result)}).inserted_id
    return dict(id=str(aid),date=date.isoformat())
