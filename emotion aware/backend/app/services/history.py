from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.db.database import get_store
from app.models.emotion import EmotionHistoryItem


async def save_history(item: EmotionHistoryItem) -> EmotionHistoryItem:
    store = get_store()
    payload = item.model_dump()
    if hasattr(store, "add_history"):
        await store.add_history(item.user_id, payload)
    else:
        await store.history.insert_one(payload)
    return item


async def fetch_recent_history(user_id: str, days: int = 3) -> list[EmotionHistoryItem]:
    store = get_store()
    if hasattr(store, "get_history"):
        records = await store.get_history(user_id, days=days)
    else:
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        cursor = store.history.find(
            {"user_id": user_id, "created_at": {"$gte": cutoff}}
        ).sort("created_at", -1)
        records = await cursor.to_list(length=100)
    return [EmotionHistoryItem(**record) for record in records]
