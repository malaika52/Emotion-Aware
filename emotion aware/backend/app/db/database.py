from __future__ import annotations

from typing import Any

from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import get_settings
from app.db.memory_store import memory_store

_client: AsyncIOMotorClient | None = None
_database: Any = None


async def connect_to_mongo() -> None:
    global _client, _database
    settings = get_settings()
    try:
        _client = AsyncIOMotorClient(settings.mongodb_uri, serverSelectionTimeoutMS=1000)
        await _client.admin.command("ping")
        _database = _client[settings.mongodb_db]
    except Exception:
        _client = None
        _database = None


async def close_mongo_connection() -> None:
    global _client
    if _client:
        _client.close()
        _client = None


def get_store() -> Any:
    if _database is None:
        return memory_store
    return _database
