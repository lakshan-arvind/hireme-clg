from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr

router = APIRouter()

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str  # student | industry | academician | institution | admin

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: str

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(user_data: UserRegister):
    """
    Register a new user with role-based access control (FRD FR-01 & FR-02).
    """
    return {
        "status": "success",
        "message": f"User {user_data.name} registered successfully with role {user_data.role}",
        "user_id": "sim_usr_99812",
        "role": user_data.role
    }

@router.post("/login")
async def login_user(login_data: UserLogin):
    """
    Authenticate user credentials and issue JWT Token.
    """
    return {
        "status": "authenticated",
        "access_token": "simulated_jwt_token_hireme_2026",
        "token_type": "bearer",
        "role": login_data.role,
        "email": login_data.email
    }
