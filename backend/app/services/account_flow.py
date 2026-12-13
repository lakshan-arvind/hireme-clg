"""Email-first sign-in with one-time codes (OTP).

Flow
----
1. ``check_email``: is this a returning user (ask for the password) or a new one?
2. ``send_code``: email a 6-digit code, for ``signup`` (new address) or ``reset`` (forgot password).
   The page gets back a signed ``challenge`` that holds the email, purpose, portal and a keyed hash of
   the code. The code itself is only ever in the email.
3. ``verify_code``: checks the code typed on the same page and returns a short-lived ``verified`` token.
4. ``complete_signup`` (name + password) or ``reset_password`` (new password) use that token, then sign in.

Codes are generated and checked here, so the same flow works in Supabase mode and local mode.
Emails go out over SMTP (``SMTP_*`` settings). Without SMTP outside production, the code is logged
and returned to the page as ``dev_code``, so development works without a mail server.
"""
from __future__ import annotations

import asyncio
import hashlib
import hmac
import logging
import secrets
import smtplib
import time
import uuid
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from typing import Optional

from app.config import settings
from app.database import get_database, using_supabase
from app.db.supabase_client import SupabaseError, supabase
from app.services.auth_service import (
    ROLES,
    AuthError,
    create_access_token,
    create_user,
    decode_token,
    get_user_by_email,
    hash_password,
    normalize_role,
    sign_in,
)

logger = logging.getLogger(__name__)

PURPOSES = ("signup", "reset")
CODE_DIGITS = 6
MAX_ATTEMPTS = 5
RESEND_COOLDOWN_S = 30
VERIFIED_TTL = timedelta(minutes=15)

_last_sent: dict[str, float] = {}
_attempts: dict[str, int] = {}
_spent: dict[str, float] = {}  # challenge / verified-token ids already used, with their expiry


# ------------------------------------------------------------------ helpers
def _norm(email: str) -> str:
    return (email or "").strip().lower()


def _code_hash(code: str, email: str, purpose: str, jti: str) -> str:
    message = f"{purpose}:{email}:{jti}:{code}".encode("utf-8")
    return hmac.new(settings.SECRET_KEY.encode("utf-8"), message, hashlib.sha256).hexdigest()


def _prune(now: float) -> None:
    for key in [k for k, exp in _spent.items() if exp < now]:
        _spent.pop(key, None)
        _attempts.pop(key, None)
    if len(_last_sent) > 5000:
        _last_sent.clear()


def _spend(jti: str, exp: float) -> None:
    _spent[jti] = exp


def _throttle(purpose: str, email: str) -> None:
    key = f"{purpose}:{email}"
    now = time.monotonic()
    last = _last_sent.get(key)
    if last and now - last < RESEND_COOLDOWN_S:
        wait = int(RESEND_COOLDOWN_S - (now - last)) + 1
        raise AuthError(f"A code was just sent. Check your inbox, or request a new one in {wait} seconds.", 429)
    _last_sent[key] = now


def _validate_password(password: str) -> None:
    if len(password or "") < 8:
        raise AuthError("Password must be at least 8 characters", 400)


def smtp_configured() -> bool:
    return bool(settings.SMTP_HOST.strip())


def _send_smtp(to: str, subject: str, text: str) -> None:
    message = EmailMessage()
    message["From"] = settings.SMTP_FROM or settings.SMTP_USER
    message["To"] = to
    message["Subject"] = subject
    message.set_content(text)
    if settings.SMTP_PORT == 465:
        server = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20)
    else:
        server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20)
    with server:
        if settings.SMTP_PORT != 465 and settings.SMTP_STARTTLS:
            server.starttls()
        if settings.SMTP_USER:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.send_message(message)


async def _deliver_code(to: str, purpose: str, code: str) -> dict:
    """Email the code. Returns extra fields for the API answer (``dev_code`` in development only)."""
    minutes = settings.EMAIL_CODE_EXPIRE_MINUTES
    if purpose == "signup":
        subject = f"{code} is your HireMe verification code"
        intro = "Welcome to HireMe! Enter this code on the sign-up page to verify your email:"
    else:
        subject = f"{code} is your HireMe password reset code"
        intro = "We received a request to reset your HireMe password. Enter this code on the sign-in page:"
    text = (f"{intro}\n\n    {code}\n\nThe code works for {minutes} minutes. "
            "If you did not ask for it, you can ignore this email.\n\nHireMe")
    if smtp_configured():
        try:
            await asyncio.to_thread(_send_smtp, to, subject, text)
        except (OSError, smtplib.SMTPException) as exc:
            logger.warning("SMTP delivery failed: %s", exc.__class__.__name__)
            raise AuthError("We could not send the email right now. Please try again shortly.", 502) from exc
        return {}
    if settings.ENVIRONMENT == "production":
        logger.error("SMTP is not configured: verification emails cannot be sent")
        raise AuthError("Email delivery is not configured on this server.", 503)
    logger.warning("SMTP is not configured; %s code for %s: %s", purpose, to, code)
    return {"dev_code": code}


def _claims(token: str, kind: str) -> dict:
    payload = decode_token(token or "")
    if not payload or payload.get("kind") != kind or payload.get("purpose") not in PURPOSES:
        raise AuthError(
            "This code has expired. Request a new one." if kind == "otp" else "Your verification has expired. Start again.",
            400,
        )
    if payload.get("jti") in _spent:
        raise AuthError("This code was already used. Request a new one.", 400)
    return payload


# ------------------------------------------------------------------ steps
async def check_email(email: str) -> dict:
    doc = await get_user_by_email(_norm(email))
    if doc:
        return {"exists": True, "role": normalize_role(doc.get("role"))}
    return {"exists": False, "role": None}


async def send_code(email: str, purpose: str, role: Optional[str] = None) -> dict:
    email = _norm(email)
    if purpose not in PURPOSES:
        raise AuthError("Unknown purpose", 400)
    registered = await get_user_by_email(email)
    if purpose == "signup" and registered:
        raise AuthError("This email is already registered. Sign in with your password.", 409)
    if purpose == "reset" and not registered:
        raise AuthError("There is no account with this email. Use New Registration to create one.", 404)
    if settings.ENVIRONMENT == "production" and settings.SECRET_KEY == "local-dev-only-secret-change-me":
        logger.error("SECRET_KEY is the development default: refusing to issue sign-in codes")
        raise AuthError("Sign-up is not configured on this server yet (SECRET_KEY).", 503)
    _prune(time.time())
    _throttle(purpose, email)

    chosen = normalize_role(role) if normalize_role(role) in ROLES else "student"
    if purpose == "reset":
        chosen = normalize_role(registered.get("role"))
    code = f"{secrets.randbelow(10 ** CODE_DIGITS):0{CODE_DIGITS}d}"
    jti = uuid.uuid4().hex
    try:
        extra = await _deliver_code(email, purpose, code)
    except AuthError:
        _last_sent.pop(f"{purpose}:{email}", None)
        raise
    challenge = create_access_token(
        {"sub": email, "kind": "otp", "purpose": purpose, "role": chosen, "jti": jti,
         "h": _code_hash(code, email, purpose, jti)},
        timedelta(minutes=settings.EMAIL_CODE_EXPIRE_MINUTES),
    )
    return {"challenge": challenge, "expires_in": settings.EMAIL_CODE_EXPIRE_MINUTES * 60, **extra}


async def verify_code(challenge: str, code: str) -> dict:
    claims = _claims(challenge, "otp")
    jti = claims["jti"]
    attempts = _attempts.get(jti, 0)
    if attempts >= MAX_ATTEMPTS:
        raise AuthError("Too many wrong codes. Request a new one.", 429)
    expected = claims["h"]
    given = _code_hash((code or "").strip(), claims["sub"], claims["purpose"], jti)
    if not hmac.compare_digest(expected, given):
        _attempts[jti] = attempts + 1
        left = MAX_ATTEMPTS - attempts - 1
        if not left:
            _spend(jti, float(claims["exp"]))
        raise AuthError(
            f"That code is not right. {left} attempt{'s' if left != 1 else ''} left." if left else
            "Too many wrong codes. Request a new one.",
            400 if left else 429,
        )
    _spend(jti, float(claims["exp"]))
    verified = create_access_token(
        {"sub": claims["sub"], "kind": "verified", "purpose": claims["purpose"], "role": claims["role"],
         "jti": uuid.uuid4().hex},
        VERIFIED_TTL,
    )
    return {"verified": True, "token": verified, "purpose": claims["purpose"], "email": claims["sub"],
            "role": claims["role"]}


async def complete_signup(token: str, name: str, password: str) -> dict:
    claims = _claims(token, "verified")
    if claims["purpose"] != "signup":
        raise AuthError("Your verification has expired. Start again.", 400)
    name = (name or "").strip()
    if not name:
        raise AuthError("Please enter your name", 400)
    _validate_password(password)
    email = claims["sub"]
    if await get_user_by_email(email):
        raise AuthError("This email is already registered. Sign in with your password.", 409)
    await create_user(name, email, password, claims.get("role") or "student")
    _spend(claims["jti"], float(claims["exp"]))
    return await sign_in(email, password)


async def reset_password(token: str, password: str) -> dict:
    claims = _claims(token, "verified")
    if claims["purpose"] != "reset":
        raise AuthError("Your verification has expired. Start again.", 400)
    _validate_password(password)
    email = claims["sub"]
    db = await get_database()
    doc = await db.users.find_one({"email": email})
    if not doc:
        raise AuthError("There is no account with this email.", 404)
    if using_supabase():
        try:
            await supabase.admin_update_user(str(doc["_id"]), {"password": password})
        except SupabaseError as exc:
            if exc.status in (400, 422):
                raise AuthError(str(exc), 400) from exc
            raise
    else:
        new_hash = await asyncio.to_thread(hash_password, password)
        await db.users.update_one({"_id": doc["_id"]}, {"$set": {
            "password_hash": new_hash, "updated_at": datetime.now(timezone.utc).isoformat(),
        }})
    _spend(claims["jti"], float(claims["exp"]))
    return await sign_in(email, password)
