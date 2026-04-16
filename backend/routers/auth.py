from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from utils.config import settings
import secrets

router = APIRouter()

class LoginRequest(BaseModel):
    password: str

@router.post("/login")
def login(body: LoginRequest):
    """
    Simple password-based admin login.
    In production, use proper hashing (bcrypt) and JWT.
    """
    if not secrets.compare_digest(body.password, settings.ADMIN_SECRET_KEY):
        raise HTTPException(status_code=401, detail="Invalid password")
    # Return a simple bearer token (admin key is fine for MVP)
    return {
        "access_token": settings.ADMIN_SECRET_KEY,
        "token_type": "bearer",
        "message": "Login successful"
    }

@router.get("/verify")
def verify_token(token: str):
    if not secrets.compare_digest(token, settings.ADMIN_SECRET_KEY):
        raise HTTPException(status_code=401, detail="Invalid token")
    return {"valid": True}
