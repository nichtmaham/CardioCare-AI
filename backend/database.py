"""MongoDB connection and indexes. One cached database handle."""
import os
from pathlib import Path
from functools import lru_cache
from pymongo import MongoClient, DESCENDING
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / '.env')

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
