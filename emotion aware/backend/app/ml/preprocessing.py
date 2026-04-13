import io
import tempfile

import cv2
import librosa
import numpy as np
import soundfile as sf


def extract_face_frame(video_bytes: bytes) -> np.ndarray:
    # Video bytes are written to a temp file so OpenCV can read the first usable frame.
    frame = None
    with tempfile.NamedTemporaryFile(suffix=".webm") as temp_file:
        temp_file.write(video_bytes)
        temp_file.flush()
        capture = cv2.VideoCapture(temp_file.name)
        ok, frame = capture.read()
        capture.release()
    if not ok or frame is None:
        frame = np.zeros((224, 224, 3), dtype=np.uint8)
    return cv2.resize(frame, (224, 224))


def extract_audio_features(audio_bytes: bytes) -> np.ndarray:
    data, sample_rate = sf.read(io.BytesIO(audio_bytes), dtype="float32", always_2d=False)
    if data.ndim > 1:
        data = np.mean(data, axis=1)
    mfcc = librosa.feature.mfcc(y=data, sr=sample_rate, n_mfcc=40)
    mel = librosa.feature.melspectrogram(y=data, sr=sample_rate, n_mels=64)
    features = np.concatenate([np.mean(mfcc, axis=1), np.mean(mel, axis=1)])
    return features.astype(np.float32)
