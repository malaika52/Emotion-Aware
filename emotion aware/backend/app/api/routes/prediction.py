import base64

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.api.deps import current_user
from app.models.emotion import EmotionPrediction
from app.services.prediction import predict_emotion

router = APIRouter(tags=["prediction"])

_uploaded_video: dict[str, bytes] = {}
_uploaded_audio: dict[str, bytes] = {}


@router.post("/upload-video")
async def upload_video(video: UploadFile = File(...), user=Depends(current_user)) -> dict:
    _uploaded_video[user["id"]] = await video.read()
    return {"message": "Video uploaded", "size": len(_uploaded_video[user["id"]])}


@router.post("/upload-audio")
async def upload_audio(audio: UploadFile = File(...), user=Depends(current_user)) -> dict:
    _uploaded_audio[user["id"]] = await audio.read()
    return {"message": "Audio uploaded", "size": len(_uploaded_audio[user["id"]])}


@router.post("/predict-emotion", response_model=EmotionPrediction)
async def predict_emotion_route(
    user=Depends(current_user),
    video: UploadFile | None = File(default=None),
    audio: UploadFile | None = File(default=None),
) -> EmotionPrediction:
    if video is not None:
        _uploaded_video[user["id"]] = await video.read()
    if audio is not None:
        _uploaded_audio[user["id"]] = await audio.read()

    video_bytes = _uploaded_video.get(user["id"])
    audio_bytes = _uploaded_audio.get(user["id"])

    if not video_bytes or not audio_bytes:
        raise HTTPException(status_code=400, detail="Video and audio are both required before prediction")

    return await predict_emotion(user["id"], video_bytes=video_bytes, audio_bytes=audio_bytes)


@router.post("/predict-emotion/base64", response_model=EmotionPrediction)
async def predict_emotion_base64(payload: dict, user=Depends(current_user)) -> EmotionPrediction:
    try:
        video_bytes = base64.b64decode(payload["video"])
        audio_bytes = base64.b64decode(payload["audio"])
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid base64 payload") from exc
    return await predict_emotion(user["id"], video_bytes=video_bytes, audio_bytes=audio_bytes)
