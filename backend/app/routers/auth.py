from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from app.services.auth_service import (
    authenticate_user,
    create_user,
    create_access_token,
    normalize_role,
    serialize_user,
    get_user_by_id,
    verify_password_async,
    update_user_profile,
)
from app.dependencies import get_current_user
from fastapi import Depends

router = APIRouter()


class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str
    college: str | None = None
    organization: str | None = None
    institution: str | None = None
    institution_id: str | None = None
    department: str | None = None
    designation: str | None = None
    expertise: str | None = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: str


class ProfileUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    location: str | None = None
    linkedin: str | None = None
    github: str | None = None
    portfolio: str | None = None
    college: str | None = None
    degree: str | None = None
    year: str | None = None
    semester: str | None = None
    cgpa: str | None = None
    branch: str | None = None
    roll_no: str | None = None
    department: str | None = None
    designation: str | None = None
    organization: str | None = None
    institution: str | None = None
    industry: str | None = None
    expertise: str | None = None
    languages: list[str] | None = None
    interests: list[str] | None = None
    achievements: list[str] | None = None
    career_goal: str | None = None


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(user_data: UserRegister):
    role = normalize_role(user_data.role)
    extra = {}
    if user_data.college:
        extra["college"] = user_data.college
    if user_data.organization:
        extra["organization"] = user_data.organization
    if user_data.institution:
        extra["institution"] = user_data.institution
    if user_data.department:
        extra["department"] = user_data.department
    if user_data.designation:
        extra["designation"] = user_data.designation
    if user_data.expertise:
        extra["expertise"] = user_data.expertise

    if role == "student":
        if not user_data.institution_id:
            raise HTTPException(status_code=400, detail="Please select your institution from the list")
        inst_user = await get_user_by_id(user_data.institution_id)
        if not inst_user or inst_user.get("role") != "institution":
            raise HTTPException(status_code=400, detail="Invalid institution selected")
        inst_name = inst_user.get("institution", "").strip()
        if not inst_name:
            raise HTTPException(status_code=400, detail="Selected institution has no registered name")
        extra["institution_id"] = inst_user["id"]
        extra["college"] = inst_name
        extra["institution_name"] = inst_name

    try:
        user = await create_user(
            user_data.name,
            user_data.email,
            user_data.password,
            user_data.role,
            extra,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    token = create_access_token({"sub": user["id"], "role": user["role"], "email": user["email"]})
    return {
        "status": "success",
        "access_token": token,
        "token_type": "bearer",
        "user": user,
    }


@router.post("/login")
async def login_user(login_data: UserLogin):
    role = normalize_role(login_data.role.lower() if login_data.role else login_data.role)
    user = await authenticate_user(login_data.email, login_data.password, role)
    if not user:
        # Running on the offline JSON fallback? The account may only exist in
        # MongoDB, so try to get back onto it before rejecting the login.
        from app.database import db as db_state, try_reconnect_primary

        if db_state.use_local and await try_reconnect_primary(force=True):
            user = await authenticate_user(login_data.email, login_data.password, role)
    if not user:
        from app.database import get_database

        db = await get_database()
        doc = await db.users.find_one({"email": login_data.email.lower()})
        if doc and await verify_password_async(login_data.password, doc.get("password_hash", "")):
            actual = normalize_role(str(doc.get("role", "")).lower())
            raise HTTPException(
                status_code=401,
                detail=f"Wrong role selected. This account is registered as '{actual}'. Choose that role on the sign-in page.",
            )
        raise HTTPException(status_code=401, detail="Invalid email, password, or role")

    token = create_access_token({"sub": user["id"], "role": user["role"], "email": user["email"]})
    return {
        "status": "authenticated",
        "access_token": token,
        "token_type": "bearer",
        "role": user["role"],
        "email": user["email"],
        "user": user,
    }


@router.get("/me")
async def get_me(user=Depends(get_current_user)):
    return {"user": user}


@router.patch("/me")
async def patch_me(body: ProfileUpdate, user=Depends(get_current_user)):
    updated = await update_user_profile(user["id"], body.model_dump(exclude_none=True))
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return {"user": updated}
