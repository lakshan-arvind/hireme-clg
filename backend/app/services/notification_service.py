from datetime import datetime, timezone
from typing import Optional
from bson import ObjectId
from app.database import get_database


async def create_notification(
    user_id: str,
    title: str,
    message: str,
    category: str = "Recruitment",
    metadata: Optional[dict] = None,
):
    db = await get_database()
    doc = {
        "user_id": user_id,
        "title": title,
        "message": message,
        "category": category,
        "unread": True,
        "metadata": metadata or {},
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await db.notifications.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    return doc


async def get_notifications_for_user(user_id: str, limit: int = 50):
    db = await get_database()
    cursor = db.notifications.find({"user_id": user_id}).sort("created_at", -1).limit(limit)
    items = []
    async for doc in cursor:
        items.append(_serialize(doc))
    return items


async def mark_read(notification_id: str, user_id: str):
    db = await get_database()
    await db.notifications.update_one(
        {"_id": ObjectId(notification_id), "user_id": user_id},
        {"$set": {"unread": False}},
    )


async def mark_all_read(user_id: str):
    db = await get_database()
    await db.notifications.update_many(
        {"user_id": user_id, "unread": True},
        {"$set": {"unread": False}},
    )


async def get_unread_count(user_id: str) -> int:
    db = await get_database()
    return await db.notifications.count_documents({"user_id": user_id, "unread": True})


def _serialize(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "title": doc.get("title", ""),
        "message": doc.get("message", ""),
        "category": doc.get("category", "System"),
        "unread": doc.get("unread", True),
        "metadata": doc.get("metadata", {}),
        "created_at": doc.get("created_at", ""),
    }
