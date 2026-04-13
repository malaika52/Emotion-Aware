from __future__ import annotations

import json
from pathlib import Path

import numpy as np

from app.core.config import get_settings
from app.models.emotion import EmotionLabel

EMOTIONS: list[EmotionLabel] = ["Depressed", "Stressed", "Happy", "Sad", "Surprised", "Recovering"]


class EmotionInferenceService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.weight_path = Path(self.settings.model_dir) / "fusion_config.json"
        self.face_bias = np.array([0.08, 0.18, 0.22, 0.18, 0.14, 0.20], dtype=np.float32)
        self.voice_bias = np.array([0.10, 0.20, 0.18, 0.22, 0.12, 0.18], dtype=np.float32)
        self.history_bias = np.array([0.18, 0.16, 0.12, 0.18, 0.06, 0.30], dtype=np.float32)
        self._load_overrides()

    def _load_overrides(self) -> None:
        if self.weight_path.exists():
            config = json.loads(self.weight_path.read_text(encoding="utf-8"))
            self.face_bias = np.array(config.get("face_bias", self.face_bias.tolist()), dtype=np.float32)
            self.voice_bias = np.array(config.get("voice_bias", self.voice_bias.tolist()), dtype=np.float32)
            self.history_bias = np.array(config.get("history_bias", self.history_bias.tolist()), dtype=np.float32)

    def _normalize(self, values: np.ndarray) -> np.ndarray:
        total = float(values.sum())
        return values / total if total else np.full_like(values, 1 / len(values))

    def predict_face(self, face_frame: np.ndarray) -> tuple[EmotionLabel, np.ndarray]:
        brightness = float(np.mean(face_frame) / 255.0)
        scores = self.face_bias.copy()
        scores[2] += brightness * 0.2
        scores[0] += (1 - brightness) * 0.15
        scores = self._normalize(scores)
        return EMOTIONS[int(np.argmax(scores))], scores

    def predict_voice(self, audio_features: np.ndarray) -> tuple[EmotionLabel, np.ndarray]:
        energy = float(np.mean(np.abs(audio_features)))
        scores = self.voice_bias.copy()
        scores[1] += min(energy / 50.0, 0.18)
        scores[5] += 0.08 if energy < 4 else 0
        scores = self._normalize(scores)
        return EMOTIONS[int(np.argmax(scores))], scores

    def predict_history(self, history_labels: list[EmotionLabel]) -> np.ndarray:
        scores = self.history_bias.copy()
        for label in history_labels[-12:]:
            scores[EMOTIONS.index(label)] += 0.08
        return self._normalize(scores)

    def fuse(self, face_scores: np.ndarray, voice_scores: np.ndarray, history_scores: np.ndarray) -> tuple[EmotionLabel, float, float]:
        fused = 0.4 * face_scores + 0.35 * voice_scores + 0.25 * history_scores
        fused = self._normalize(fused)
        winner = int(np.argmax(fused))
        return EMOTIONS[winner], float(fused[winner]), float(history_scores[winner])


emotion_inference_service = EmotionInferenceService()
