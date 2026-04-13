from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str


class PredictionRequest(BaseModel):
    user_id: str | None = None
