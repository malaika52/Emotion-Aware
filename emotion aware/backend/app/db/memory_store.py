from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta, timezone


class MemoryStore:
    def __init__(self) -> None:
        self.users: dict[str, dict] = {}
        self.history: dict[str, list[dict]] = defaultdict(list)

    async def create_user(self, user: dict) -> dict:
        self.users[user["email"]] = user
        return user

    async def get_user_by_email(self, email: str) -> dict | None:
        return self.users.get(email)

    async def get_user_by_id(self, user_id: str) -> dict | None:
        return next((user for user in self.users.values() if user["id"] == user_id), None)

    async def add_history(self, user_id: str, event: dict) -> dict:
        self.history[user_id].append(event)
        return event

    async def get_history(self, user_id: str, days: int = 3) -> list[dict]:
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        return [item for item in self.history[user_id] if item["created_at"] >= cutoff]


memory_store = MemoryStore()
