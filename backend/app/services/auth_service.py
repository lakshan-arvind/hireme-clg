"""Accounts, sign-in and token verification.

Supabase mode (production): identities live in Supabase Auth. Registration
creates the auth user with the service-role admin API and writes the matching
``profiles`` row; sign-in exchanges email/password for a Supabase session; every
protected request's access token is verified before the profile is loaded.

Local mode (offline development / tests): bcrypt hashes in the JSON store and
self-issued HS256 JWTs.

Only two roles exist: ``student`` (job seeker) and ``company`` (employer).
"""
import asyncio
import logging
import time
from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
from jose import JWTError, jwt

from app.config import settings
from app.database import get_database, using_supabase
from app.db.supabase_client import SupabaseError, supabase

logger = logging.getLogger(__name__)

ROLE_ALIASES = {"industry": "company", "employer": "company", "job_seeker": "student", "candidate": "student"}
ROLES = {"student", "company"}

PROFILE_FIELDS = (
    "college", "degree", "year", "semester", "cgpa", "branch", "roll_no",
    "skills", "profileCompleteness",
    "organization", "industry", "website", "company_description", "company_size", "headquarters",
    "phone", "location", "linkedin", "github", "portfolio",
    "languages", "interests", "achievements", "career_goal",
)

EDITABLE_FIELDS = set(PROFILE_FIELDS) - {"profileCompleteness"} | {"name"}


class AuthError(Exception):
    def __init__(self, message: str, status: int = 401):
        super().__init__(message)
        self.status = status


def normalize_role(role: Optional[str]) -> str:
    value = str(role or "").strip().lower()
    return ROLE_ALIASES.get(value, value)


# ----------------------------------------------------------------- passwords
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:  # noqa: BLE001 - malformed hash means "no match"
        return False


async def verify_password_async(plain: str, hashed: str) -> bool:
    return await asyncio.to_thread(verify_password, plain, hashed)


# -------------------------------------------------------------- local tokens
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None


# ------------------------------------------------------- Supabase token check
_TOKEN_CACHE: dict[str, tuple[str, float]] = {}
_TOKEN_CACHE_TTL_S = 60
_TOKEN_CACHE_MAX = 2048


def _decode_supabase_jwt(token: str) -> Optional[str]:
    if not settings.SUPABASE_JWT_SECRET:
        return None
    try:
        payload = jwt.decode(
            token, settings.SUPABASE_JWT_SECRET, algorithms=["HS256"], audience="authenticated"
        )
    except JWTError:
        return None
    return payload.get("sub")


async def resolve_token_subject(token: str) -> Optional[str]:
    """Return the user id an access token belongs to, or None if it is not valid."""
    if not token:
        return None
    if not using_supabase():
        payload = decode_token(token)
        return payload.get("sub") if payload else None

    sub = _decode_supabase_jwt(token)
    if sub:
        return sub

    cached = _TOKEN_CACHE.get(token)
    now = time.monotonic()
    if cached and cached[1] > now:
        return cached[0]
    try:
        auth_user = await supabase.get_auth_user(token)
    except SupabaseError as exc:
        if exc.status in (401, 403):
            return None
        logger.warning("Supabase token verification failed: %s", exc)
        raise
    user_id = auth_user.get("id")
    if user_id:
        if len(_TOKEN_CACHE) >= _TOKEN_CACHE_MAX:
            _TOKEN_CACHE.clear()
        _TOKEN_CACHE[token] = (user_id, now + _TOKEN_CACHE_TTL_S)
    return user_id


# ------------------------------------------------------------------ profiles
def serialize_user(doc: dict) -> dict:
    if not doc:
        return {}
    user = {
        "id": str(doc["_id"]),
        "name": doc.get("name", ""),
        "email": doc.get("email", ""),
        "role": normalize_role(doc.get("role", "")),
        "avatar": doc.get("avatar"),
    }
    for key in PROFILE_FIELDS:
        if key in doc:
            user[key] = doc[key]
    return user


async def get_user_by_email(email: str) -> Optional[dict]:
    db = await get_database()
    return await db.users.find_one({"email": email.strip().lower()})


async def get_user_by_id(user_id: str) -> Optional[dict]:
    if not user_id:
        return None
    db = await get_database()
    doc = await db.users.find_one({"_id": str(user_id)})
    return serialize_user(doc) if doc else None


def _completeness(doc: dict) -> int:
    if normalize_role(doc.get("role")) == "company":
        keys = ("name", "organization", "industry", "website", "company_description", "location")
    else:
        keys = ("name", "college", "degree", "phone", "skills", "career_goal", "location")
    filled = sum(1 for k in keys if doc.get(k))
    return round(20 + 80 * filled / len(keys))


async def update_user_profile(user_id: str, updates: dict) -> Optional[dict]:
    db = await get_database()
    payload = {k: v for k, v in updates.items() if k in EDITABLE_FIELDS and v is not None}
    doc = await db.users.find_one({"_id": str(user_id)})
    if not doc:
        return None
    if payload:
        merged = {**doc, **payload}
        payload["profileCompleteness"] = max(int(doc.get("profileCompleteness") or 0), _completeness(merged))
        payload["updated_at"] = datetime.now(timezone.utc).isoformat()
        await db.users.update_one({"_id": str(user_id)}, {"$set": payload})
    return await get_user_by_id(user_id)


# -------------------------------------------------------------- registration
def _validate_registration(role: str, password: str) -> None:
    if role not in ROLES:
        raise AuthError("Registration is only available for employees and employers", 400)
    if len(password) < 8:
        raise AuthError("Password must be at least 8 characters", 400)


async def create_user(name: str, email: str, password: str, role: str, extra: Optional[dict] = None) -> dict:
    role = normalize_role(role)
    email = email.strip().lower()
    _validate_registration(role, password)
    if await get_user_by_email(email):
        raise AuthError("Email already registered", 400)

    now = datetime.now(timezone.utc).isoformat()
    profile = {"name": name.strip(), "email": email, "role": role, "created_at": now, "updated_at": now}
    profile.update({k: v for k, v in (extra or {}).items() if k in PROFILE_FIELDS and v not in (None, "")})
    profile["profileCompleteness"] = _completeness(profile)
    db = await get_database()

    if not using_supabase():
        profile["password_hash"] = await asyncio.to_thread(hash_password, password)
        await db.users.insert_one(profile)
        return serialize_user(profile)

    try:
        auth_user = await supabase.admin_create_user(email, password, {"name": profile["name"], "role": role})
    except SupabaseError as exc:
        if exc.status in (400, 409, 422) and "already" in str(exc).lower():
            raise AuthError("Email already registered", 400) from exc
        if exc.status in (400, 422):
            raise AuthError(str(exc), 400) from exc
        raise
    profile["_id"] = auth_user["id"]
    try:
        # The on_auth_user_created trigger may already have inserted a bare row; merge into it.
        saved = await db.users.upsert_one(profile)
    except Exception:
        await supabase.admin_delete_user(auth_user["id"])
        raise
    return serialize_user(saved)


# ------------------------------------------------------------------- sign-in
async def _ensure_profile(auth_user: dict) -> dict:
    """Profile for a Supabase auth user, created from its metadata if it is missing."""
    user = await get_user_by_id(auth_user["id"])
    if user:
        return user
    meta = auth_user.get("user_metadata") or {}
    role = normalize_role(meta.get("role")) if normalize_role(meta.get("role")) in ROLES else "student"
    now = datetime.now(timezone.utc).isoformat()
    db = await get_database()
    saved = await db.users.upsert_one({
        "_id": auth_user["id"],
        "email": (auth_user.get("email") or "").lower(),
        "name": meta.get("name") or (auth_user.get("email") or "").split("@")[0],
        "role": role,
        "created_at": now,
        "updated_at": now,
    })
    return serialize_user(saved)


async def sign_in(email: str, password: str) -> dict:
    """Verify credentials. Returns ``{"user", "access_token", "refresh_token", "expires_in"}``."""
    email = email.strip().lower()
    if not using_supabase():
        db = await get_database()
        doc = await db.users.find_one({"email": email})
        if not doc or not await verify_password_async(password, doc.get("password_hash", "")):
            raise AuthError("Invalid email or password")
        user = serialize_user(doc)
        token = create_access_token({"sub": user["id"], "role": user["role"], "email": user["email"]})
        return {
            "user": user,
            "access_token": token,
            "refresh_token": None,
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        }

    try:
        session = await supabase.sign_in_with_password(email, password)
    except SupabaseError as exc:
        if exc.status in (400, 401):
            message = str(exc).lower()
            if "not confirmed" in message:
                raise AuthError("Please confirm your email address before signing in") from exc
            raise AuthError("Invalid email or password") from exc
        raise
    user = await _ensure_profile(session["user"])
    return {
        "user": user,
        "access_token": session["access_token"],
        "refresh_token": session.get("refresh_token"),
        "expires_in": session.get("expires_in"),
    }


async def refresh(refresh_token: str) -> dict:
    if not using_supabase():
        raise AuthError("Token refresh is only available with Supabase Auth", 400)
    try:
        session = await supabase.refresh_session(refresh_token)
    except SupabaseError as exc:
        if exc.status in (400, 401):
            raise AuthError("Session expired. Please sign in again.") from exc
        raise
    user = await _ensure_profile(session["user"])
    return {
        "user": user,
        "access_token": session["access_token"],
        "refresh_token": session.get("refresh_token"),
        "expires_in": session.get("expires_in"),
    }


async def sign_out(access_token: str) -> None:
    if using_supabase() and access_token:
        try:
            await supabase.sign_out(access_token)
        except SupabaseError as exc:  # an already-expired session is fine
            logger.info("Supabase sign-out: %s", exc)
    _TOKEN_CACHE.pop(access_token, None)
