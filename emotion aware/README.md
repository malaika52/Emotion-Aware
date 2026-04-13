# Emotion-Aware Web System

Full-stack starter for a multimodal emotion-aware web application with:

- React + Tailwind dashboard
- FastAPI backend with auth and history
- Fusion-based facial + vocal + recent-history prediction flow
- MongoDB support with in-memory fallback for local demos

## Structure

```text
backend/
  app/
    api/
    core/
    db/
    ml/
    models/
    services/
  ml/
frontend/
```

## What is implemented

- User signup/login with JWT
- Media upload endpoints:
  - `/upload-video`
  - `/upload-audio`
  - `/predict-emotion`
  - `/get-history`
- Emotion history memory for the last 2-3 days
- Fusion logic combining:
  - facial signal
  - voice signal
  - recent emotional trend
- Recommendation engine
- React dashboard with:
  - auth screens
  - file-based video/audio input
  - result card
  - trend chart
  - recommendation panel

## Important note on ML

This repository is a production-style scaffold, not a fully trained clinical-grade emotion model. The `backend/app/ml` layer is designed so you can replace the heuristic fusion with real CNN and LSTM checkpoints trained on FER2013, AffectNet, RAVDESS, and CREMA-D.

Current behavior:

- Preprocesses uploaded video/audio
- Extracts one facial frame and audio features
- Runs configurable weighted fusion
- Uses recent history to bias the final label

## Backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

API starts at `http://localhost:8000`.

## Frontend setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend starts at `http://localhost:5173`.

## MongoDB

Default connection:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=emotion_aware
```

If MongoDB is unavailable, the backend falls back to in-memory storage so the demo still works.

## Training stub

Generate example fusion weights:

```bash
cd backend
python ml/train_fusion_stub.py
```

This writes `backend/models/fusion_config.json`.

## Suggested next upgrades

1. Replace the heuristic inference service with trained PyTorch or TensorFlow checkpoints.
2. Add real webcam and microphone recording in-browser with `MediaRecorder`.
3. Add WebSocket streaming for near-real-time inference.
4. Add stronger privacy controls, retention windows, and audit logging.
