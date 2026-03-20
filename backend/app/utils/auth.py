import bcrypt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer

from app.utils.webtoken import verify_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def hash_password(password: str, pepper: str) -> bytes:
    return bcrypt.hashpw((password + pepper).encode(), bcrypt.gensalt())


def check_password(password: str, pepper: str, hashed: bytes) -> bool:
    password_peppered = (password + pepper).encode("utf-8")
    return bcrypt.checkpw(password_peppered, hashed)


async def get_db_name_from_token(token: str = Depends(oauth2_scheme)) -> str:
    payload = verify_access_token(token)
    db_name = payload.get("sub")
    if not db_name:
        raise HTTPException(
            status_code=400, detail="Invalid token payload: missing 'sub'"
        )
    return db_name
