"""Persist risk assessment results associated with the signed-in user."""
from datetime import datetime, timezone
from flask import g
from bson import ObjectId
from backend.database import db

def save(inputs,result):
    date=datetime.now(timezone.utc)
    aid=db().assessments.insert_one({'user_id':ObjectId(g.user['id']),'created_at':date,'input':inputs,'result':dict(result)}).inserted_id
    return dict(id=str(aid),date=date.isoformat())
