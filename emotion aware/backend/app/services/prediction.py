from __future__ import annotations

from datetime import datetime, timezone

from app.ml.models import emotion_inference_service
from app.ml.preprocessing import extract_audio_features, extract_face_frame
from app.models.emotion import EmotionHistoryItem, EmotionPrediction
from app.services.history import fetch_recent_history, save_history
from app.services.recommendations import get_recommendation


async def predict_emotion(user_id: str, video_bytes: bytes, audio_bytes: bytes) -> EmotionPrediction:
    history = await fetch_recent_history(user_id, days=3)
    history_labels = [item.final_emotion for item in history]

    face_frame = extract_face_frame(video_bytes)
    audio_features = extract_audio_features(audio_bytes)

    facial_emotion, face_scores = emotion_inference_service.predict_face(face_frame)
    vocal_emotion, voice_scores = emotion_inference_service.predict_voice(audio_features)
    history_scores = emotion_inference_service.predict_history(history_labels)

    final_emotion, confidence, history_boost = emotion_inference_service.fuse(face_scores, voice_scores, history_scores)

    prediction = EmotionPrediction(
        facial_emotion=facial_emotion,
        vocal_emotion=vocal_emotion,
        final_emotion=final_emotion,
        confidence=round(confidence, 3),
        recommendation=get_recommendation(final_emotion),
        history_boost=round(history_boost, 3),
    )

    await save_history(
        EmotionHistoryItem(
            user_id=user_id,
            final_emotion=prediction.final_emotion,
            facial_emotion=prediction.facial_emotion,
            vocal_emotion=prediction.vocal_emotion,
            confidence=prediction.confidence,
            created_at=datetime.now(timezone.utc),
        )
    )
    return prediction
