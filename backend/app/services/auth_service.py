import asyncio
from datetime import datetime, timedelta, timezone
from typing import Optional
from bson import ObjectId
import bcrypt
from jose import JWTError, jwt
from app.config import settings
from app.database import get_database

ROLE_ALIASES = {
    "industry": "company",
    "company": "company",
}

REGISTERABLE_ROLES = {"student", "company", "academician", "institution", "mentor"}


def normalize_role(role: str) -> str:
    return ROLE_ALIASES.get(role, role)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


async def hash_password_async(password: str) -> str:
    """bcrypt is deliberately slow (~0.2s); run it in a worker thread so other requests keep flowing."""
    return await asyncio.to_thread(hash_password, password)


async def verify_password_async(plain: str, hashed: str) -> bool:
    return await asyncio.to_thread(verify_password, plain, hashed)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None


def serialize_user(doc: dict) -> dict:
    if not doc:
        return {}
    user = {
        "id": str(doc["_id"]),
        "name": doc.get("name", ""),
        "email": doc.get("email", ""),
        "role": doc.get("role", ""),
        "avatar": doc.get("avatar"),
    }
    for field in (
        "college",
        "degree",
        "year",
        "semester",
        "cgpa",
        "skills",
        "profileCompleteness",
        "organization",
        "industry",
        "institution",
        "institution_id",
        "institution_name",
        "department",
        "designation",
        "expertise",
        "phone",
        "location",
        "linkedin",
        "github",
        "portfolio",
        "branch",
        "roll_no",
        "languages",
        "interests",
        "achievements",
        "career_goal",
    ):
        if field in doc:
            user[field] = doc[field]
    return user


async def update_user_profile(user_id: str, updates: dict) -> Optional[dict]:
    db = await get_database()
    allowed = {
        "name",
        "college",
        "degree",
        "year",
        "semester",
        "cgpa",
        "organization",
        "industry",
        "institution",
        "department",
        "designation",
        "expertise",
        "phone",
        "location",
        "linkedin",
        "github",
        "portfolio",
        "branch",
        "roll_no",
        "languages",
        "interests",
        "achievements",
        "skills",
        "career_goal",
    }
    payload = {k: v for k, v in updates.items() if k in allowed and v is not None}
    if not payload:
        return await get_user_by_id(user_id)

    try:
        oid = ObjectId(user_id)
    except Exception:
        oid = user_id

    await db.users.update_one({"_id": oid}, {"$set": payload})
    await db.users.update_one({"_id": user_id}, {"$set": payload})
    if payload.get("name") or payload.get("college") or payload.get("degree"):
        completeness = min(100, 40 + len([f for f in ("name", "college", "degree", "phone") if payload.get(f)]))
        completeness_payload = {"profileCompleteness": max(completeness, 55)}
        await db.users.update_one({"_id": oid}, {"$set": completeness_payload})
        await db.users.update_one({"_id": user_id}, {"$set": completeness_payload})
    return await get_user_by_id(user_id)


async def get_user_by_email(email: str) -> Optional[dict]:
    db = await get_database()
    return await db.users.find_one({"email": email.lower()})


async def get_user_by_id(user_id: str) -> Optional[dict]:
    db = await get_database()
    try:
        doc = await db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        doc = await db.users.find_one({"_id": user_id})
    if not doc:
        doc = await db.users.find_one({"_id": str(user_id)})
    return serialize_user(doc) if doc else None


async def create_user(
    name: str,
    email: str,
    password: str,
    role: str,
    extra: Optional[dict] = None,
) -> dict:
    db = await get_database()
    role = normalize_role(role)
    if role not in REGISTERABLE_ROLES:
        raise ValueError(f"Registration is not available for role '{role}'")
    if len(password) < 6:
        raise ValueError("Password must be at least 6 characters")
    existing = await get_user_by_email(email)
    if existing:
        raise ValueError("Email already registered")

    doc = {
        "name": name,
        "email": email.lower(),
        "password_hash": await hash_password_async(password),
        "role": role,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    if extra:
        doc.update(extra)

    result = await db.users.insert_one(doc)
    inserted_id = result.inserted_id
    doc["_id"] = inserted_id if isinstance(inserted_id, str) else str(inserted_id)
    return serialize_user(doc)


async def authenticate_user(email: str, password: str, role: str) -> Optional[dict]:
    db = await get_database()
    role = normalize_role(role.lower() if role else role)
    doc = await db.users.find_one({"email": email.lower()})
    if not doc or not await verify_password_async(password, doc.get("password_hash", "")):
        return None
    doc_role = normalize_role(str(doc.get("role", "")).lower())
    if doc_role != role:
        return None
    return serialize_user(doc)
