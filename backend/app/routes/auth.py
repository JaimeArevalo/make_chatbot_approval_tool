import asyncio
import random
from fastapi import HTTPException, APIRouter, Depends, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel

from app.config import settings
from app.database import mongo_client
from app.utils.auth import check_password, hash_password, oauth2_scheme
from app.utils.webtoken import create_access_token, verify_access_token

router = APIRouter()

class RegisterSecretRequest(BaseModel):
    dealer: str
    password: str
    secret: str

class AuthRequest(BaseModel):
    dealer: str
    password: str


@router.post("/register")
async def register(secret_data: RegisterSecretRequest):
    expected_secret = settings.REGISTER_SECRET.encode()
    if not expected_secret or not check_password(
        secret_data.secret, settings.PEPPER_SECRET, expected_secret
    ):
        raise HTTPException(
            status_code=403, detail="Unauthorized to register approval password"
        )

    dealer = secret_data.dealer.lower()
    password = secret_data.password
    dbs = await mongo_client.list_database_names()
    db = mongo_client[dealer]

    if dealer in dbs:
        approval_pass = await db.configuration.find_one({"type": "approval_password"})
        if approval_pass:
            raise HTTPException(400, "Approval password already set")

    hashed = hash_password(password, settings.PEPPER_SECRET)
    await db.configuration.insert_one(
        {"type": "approval_password", "value": hashed.decode()}
    )

    return {"msg": "Approval password successfully set"}


@router.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    dealer = form_data.username.lower()
    password = form_data.password
    dbs = await mongo_client.list_database_names()

    error_msg = "Invalid database name or password"

    delay = random.uniform(0.1, 0.5)
    await asyncio.sleep(delay)

    if dealer not in dbs:
        raise HTTPException(status_code=401, detail=error_msg)

    db = mongo_client[dealer]
    approval_pass = await db.configuration.find_one({"type": "approval_password"})

    if not approval_pass:
        raise HTTPException(status_code=401, detail=error_msg)

    stored_hash = approval_pass["value"].encode()

    if not check_password(password, settings.PEPPER_SECRET, stored_hash):
        raise HTTPException(status_code=401, detail=error_msg)

    access_token = create_access_token(data={"sub": dealer})
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/validate")
async def validate_token(token: str = Depends(oauth2_scheme)):
    try:
        payload = verify_access_token(token)
        return {"sub": payload.get("sub"), "msg": "Token is valid"}
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token"
        )
