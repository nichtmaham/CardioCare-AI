
"""Database operations for assessment history."""

from bson import ObjectId
from pymongo import DESCENDING

from backend.database import db


def get_user_history(user_id):
    """Retrieve a user's saved assessments, newest first."""

    rows = db().assessments.find({
        "user_id": ObjectId(user_id)
    }).sort([
        ("created_at", DESCENDING),
        ("_id", DESCENDING)
    ])

    return [
        {
            "id": str(row["_id"]),
            "date": row["created_at"].isoformat(),
            "input": row["input"],
            "result": row["result"]
        }
        for row in rows
    ]


def clear_user_history(user_id):
    """Delete all assessments belonging to a user."""

    result = db().assessments.delete_many({
        "user_id": ObjectId(user_id)
    })

    return result.deleted_count
