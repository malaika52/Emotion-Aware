from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.services.auth import get_current_user

bearer_scheme = HTTPBearer()


async def current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)) -> dict:
    return await get_current_user(credentials.credentials)
