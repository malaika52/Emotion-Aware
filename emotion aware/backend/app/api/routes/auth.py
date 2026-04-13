from fastapi import APIRouter

from app.models.user import TokenResponse, UserCreate, UserLogin
from app.services.auth import login_user, register_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=TokenResponse)
async def signup(payload: UserCreate) -> TokenResponse:
    return await register_user(payload)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin) -> TokenResponse:
    return await login_user(payload.email, payload.password)
