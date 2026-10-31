from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field

from app.dependencies import get_current_user, security
from app.services.auth_service import (
    AuthError,
    create_user,
    normalize_role,
    refresh,
    sign_in,
    sign_out,
    update_user_profile,
)

router = APIRouter()


class UserRegister(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: str
    # Job seeker
    college: str | None = None
    degree: str | None = None
    # Employer
    organization: str | None = None
    industry: str | None = None
    website: str | None = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: str


class RefreshRequest(BaseModel):
    refresh_token: str


class ProfileUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    location: str | None = None
    linkedin: str | None = None
    github: str | None = None
    portfolio: str | None = None
    # Job seeker
    college: str | None = None
    degree: str | None = None
    year: str | None = None
    semester: str | None = None
    cgpa: str | None = None
    branch: str | None = None
    roll_no: str | None = None
    skills: list[str] | None = None
    languages: list[str] | None = None
    interests: list[str] | None = None
    achievements: list[str] | None = None
    career_goal: str | None = None
    # Employer
    organization: str | None = None
    industry: str | None = None
    website: str | None = None
    company_description: str | None = None
    company_size: str | None = None
    headquarters: str | None = None


def _session_response(result: dict, status_label: str) -> dict:
    user = result["user"]
    return {
        "status": status_label,
        "access_token": result["access_token"],
        "refresh_token": result.get("refresh_token"),
        "expires_in": result.get("expires_in"),
        "token_type": "bearer",
        "role": user["role"],
        "email": user["email"],
        "user": user,
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(body: UserRegister):
    extra = body.model_dump(exclude={"name", "email", "password", "role"}, exclude_none=True)
    try:
        await create_user(body.name, body.email, body.password, body.role, extra)
        result = await sign_in(body.email, body.password)
    except AuthError as exc:
        raise HTTPException(status_code=exc.status, detail=str(exc)) from exc
    return _session_response(result, "success")


@router.post("/login")
async def login_user(body: UserLogin):
    role = normalize_role(body.role)
    try:
        result = await sign_in(body.email, body.password)
    except AuthError as exc:
        raise HTTPException(status_code=exc.status, detail=str(exc)) from exc
    actual = result["user"]["role"]
    if actual != role:
        await sign_out(result["access_token"])
        label = "Company" if actual == "company" else "Student"
        raise HTTPException(
            status_code=401,
            detail=f"Wrong role selected. This account is registered as '{actual}'. Use the {label} sign-in.",
        )
    return _session_response(result, "authenticated")


@router.post("/refresh")
async def refresh_session(body: RefreshRequest):
    try:
        result = await refresh(body.refresh_token)
    except AuthError as exc:
        raise HTTPException(status_code=exc.status, detail=str(exc)) from exc
    return _session_response(result, "refreshed")


@router.post("/logout")
async def logout(credentials: HTTPAuthorizationCredentials = Depends(security)):
    await sign_out(credentials.credentials if credentials else "")
    return {"status": "signed_out"}


@router.get("/me")
async def get_me(user=Depends(get_current_user)):
    return {"user": user}


@router.patch("/me")
async def patch_me(body: ProfileUpdate, user=Depends(get_current_user)):
    updated = await update_user_profile(user["id"], body.model_dump(exclude_none=True))
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return {"user": updated}
