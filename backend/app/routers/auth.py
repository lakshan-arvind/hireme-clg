from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from app.services.auth_service import (
    authenticate_user,
    create_user,
    create_access_token,
    normalize_role,
    serialize_user,
    get_user_by_id,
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
    role = normalize_role(login_data.role)
    user = await authenticate_user(login_data.email, login_data.password, role)
    if not user:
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
