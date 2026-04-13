from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

EmotionLabel = Literal["Depressed", "Stressed", "Happy", "Sad", "Surprised", "Recovering"]


class EmotionPrediction(BaseModel):
    facial_emotion: EmotionLabel
    vocal_emotion: EmotionLabel
    final_emotion: EmotionLabel
    confidence: float = Field(ge=0.0, le=1.0)
    recommendation: str
    history_boost: float = Field(ge=0.0, le=1.0)


class EmotionHistoryItem(BaseModel):
    user_id: str
    final_emotion: EmotionLabel
    facial_emotion: EmotionLabel
    vocal_emotion: EmotionLabel
    confidence: float
    source: str = "fusion"
    created_at: datetime
