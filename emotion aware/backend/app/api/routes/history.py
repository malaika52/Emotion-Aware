from fastapi import APIRouter, Depends

from app.api.deps import current_user
from app.models.emotion import EmotionHistoryItem
from app.services.history import fetch_recent_history

router = APIRouter(tags=["history"])


@router.get("/get-history", response_model=list[EmotionHistoryItem])
async def get_history(user=Depends(current_user)) -> list[EmotionHistoryItem]:
    return await fetch_recent_history(user["id"], days=3)
