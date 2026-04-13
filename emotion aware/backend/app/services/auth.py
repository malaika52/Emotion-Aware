from __future__ import annotations

from uuid import uuid4

from fastapi import HTTPException, status
from jose import JWTError, jwt

from app.core.config import get_settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.db.database import get_store
from app.models.user import TokenResponse, UserCreate, UserPublic


async def register_user(payload: UserCreate) -> TokenResponse:
    store = get_store()
    existing = await _get_user_by_email(store, payload.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    user = {
        "id": str(uuid4()),
        "name": payload.name,
        "email": payload.email,
        "hashed_password": get_password_hash(payload.password),
    }

    if hasattr(store, "create_user"):
        await store.create_user(user)
    else:
        await store.users.insert_one(user)

    token = create_access_token(user["id"])
    return TokenResponse(
        access_token=token,
        user=UserPublic(id=user["id"], name=user["name"], email=user["email"]),
    )


async def login_user(email: str, password: str) -> TokenResponse:
    store = get_store()
    user = await _get_user_by_email(store, email)
    if not user or not verify_password(password, user["hashed_password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(user["id"])
    return TokenResponse(
        access_token=token,
        user=UserPublic(id=user["id"], name=user["name"], email=user["email"]),
    )


async def get_current_user(token: str) -> dict:
    settings = get_settings()
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
    except JWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc

    subject = payload.get("sub")
    if not subject:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    store = get_store()
    if hasattr(store, "get_user_by_id"):
        user = await store.get_user_by_id(subject)
    else:
        user = await store.users.find_one({"id": subject})

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


async def _get_user_by_email(store, email: str) -> dict | None:
    if hasattr(store, "get_user_by_email"):
        return await store.get_user_by_email(email)
    return await store.users.find_one({"email": email})
