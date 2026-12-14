"""Email-first sign-in with one-time codes (OTP).

Flow
----
1. ``check_email``: is this a returning user (ask for the password) or a new one?
2. ``send_code``: email a 6-digit code, for ``signup`` (new address) or ``reset`` (forgot password).
   The page gets back a signed ``challenge`` (email, purpose, portal, how the code was sent).
   The code itself is only ever in the email.
3. ``verify_code``: checks the code typed on the same page and returns a short-lived ``verified`` token.
4. ``complete_signup`` (name + password) or ``reset_password`` (new password) use that token, then sign in.

Who sends the email
-------------------
* ``smtp``: ``SMTP_HOST`` is set. This API makes the code and emails it; the challenge holds a keyed hash.
* ``supabase``: Supabase Auth makes and emails the code (``/otp`` for sign-up, ``/recover`` for reset)
  and checks it (``/verify``). Supabase's default templates send a link instead of a code, so it is used
  first (SMTP the backup) only with ``SUPABASE_EMAIL_TEMPLATES_HAVE_CODE`` on, after its templates were
  edited to show ``{{ .Token }}``. Otherwise it is used only when there is no SMTP.
* ``test``: automated test servers only (``EXPOSE_SIGNIN_CODES``). The code is returned to the page.
Otherwise the request fails with a clear "email is not set up" message; a code is never shown on screen.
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
    _completeness,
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
DEFAULT_SECRET = "local-dev-only-secret-change-me"

_last_sent: dict[str, float] = {}
_attempts: dict[str, int] = {}
_spent: dict[str, float] = {}  # challenge / verified-token ids already used, with their expiry


# ------------------------------------------------------------------ helpers
def _norm(email: str) -> str:
    return (email or "").strip().lower()


def _is_registered(doc: Optional[dict]) -> bool:
    """A finished account. A Supabase sign-up still waiting for its code does not count."""
    return bool(doc) and not doc.get("signup_pending")


def delivery_methods() -> list[str]:
    """Ways to email a code, in the order to try them. The next one is the backup if one fails."""
    smtp = bool(settings.SMTP_HOST.strip())
    methods: list[str] = []
    if using_supabase() and settings.SUPABASE_EMAIL_TEMPLATES_HAVE_CODE:
        methods = ["supabase", "smtp"] if smtp else ["supabase"]
    elif smtp:
        # Supabase's stock emails carry a link, not a code: never fall back to them.
        methods = ["smtp"]
    elif using_supabase():
        methods = ["supabase"]
    if not methods and settings.EXPOSE_SIGNIN_CODES and settings.ENVIRONMENT != "production":
        methods = ["test"]
    return methods


def delivery_method() -> Optional[str]:
    methods = delivery_methods()
    return methods[0] if methods else None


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


async def _email_code(to: str, purpose: str, code: str) -> None:
    minutes = settings.EMAIL_CODE_EXPIRE_MINUTES
    if purpose == "signup":
        subject = f"{code} is your HireMe verification code"
        intro = "Welcome to HireMe! Enter this code on the sign-up page to verify your email:"
    else:
        subject = f"{code} is your HireMe password reset code"
        intro = "We received a request to reset your HireMe password. Enter this code on the sign-in page:"
    text = (f"{intro}\n\n    {code}\n\nThe code works for {minutes} minutes. "
            "If you did not ask for it, you can ignore this email.\n\nHireMe")
    try:
        await asyncio.to_thread(_send_smtp, to, subject, text)
    except smtplib.SMTPAuthenticationError as exc:
        logger.error("SMTP login failed: check SMTP_USER / SMTP_PASSWORD")
        raise AuthError("The email server rejected our login. Please try again later.", 502) from exc
    except (OSError, smtplib.SMTPException) as exc:
        logger.warning("SMTP delivery failed: %s", exc.__class__.__name__)
        raise AuthError("We could not send the email right now. Please try again shortly.", 502) from exc


async def _send_with_supabase(email: str, purpose: str, role: str) -> None:
    """Supabase Auth makes and emails the code. A sign-up leaves an unconfirmed auth user (and, via the
    trigger, a bare profile): that profile is marked unfinished until the code is used, even if the
    email itself failed, so the address can still sign up through the backup sender."""
    if purpose == "reset":
        await supabase.send_recovery_otp(email)
        return
    db = await get_database()
    try:
        await supabase.send_email_otp(email, {"role": role})
    finally:
        await db.users.update_one({"email": email}, {"$set": {"signup_pending": True, "role": role}})


def _supabase_email_error(exc: SupabaseError) -> AuthError:
    message = str(exc)
    lowered = message.lower()
    if exc.status == 429 or "rate limit" in lowered or "security purposes" in lowered:
        return AuthError(
            "Too many emails were requested. Wait a minute and try again "
            "(Supabase's built-in mailer only sends a few emails per hour; add SMTP for more).", 429)
    if "signups not allowed" in lowered:
        return AuthError("New sign-ups are switched off in Supabase (Authentication > Sign In / Providers).", 503)
    if exc.status in (400, 422):
        return AuthError(message, 400)
    logger.warning("Supabase could not send the email: %s", exc)
    return AuthError("We could not send the email right now. Please try again shortly.", 502)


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


def _wrong_code(jti: str, exp: float) -> AuthError:
    attempts = _attempts.get(jti, 0) + 1
    _attempts[jti] = attempts
    left = MAX_ATTEMPTS - attempts
    if left <= 0:
        _spend(jti, exp)
        return AuthError("Too many wrong codes. Request a new one.", 429)
    return AuthError(f"That code is not right. {left} attempt{'s' if left != 1 else ''} left.", 400)


# ------------------------------------------------------------------ steps
async def check_email(email: str) -> dict:
    doc = await get_user_by_email(_norm(email))
    if _is_registered(doc):
        return {"exists": True, "role": normalize_role(doc.get("role"))}
    return {"exists": False, "role": None}


async def send_code(email: str, purpose: str, role: Optional[str] = None) -> dict:
    email = _norm(email)
    if purpose not in PURPOSES:
        raise AuthError("Unknown purpose", 400)
    doc = await get_user_by_email(email)
    registered = _is_registered(doc)
    if purpose == "signup" and registered:
        raise AuthError("This email is already registered. Sign in with your password.", 409)
    if purpose == "reset" and not registered:
        raise AuthError("There is no account with this email. Use New Registration to create one.", 404)
    if settings.ENVIRONMENT == "production" and settings.SECRET_KEY == DEFAULT_SECRET:
        logger.error("SECRET_KEY is the development default: refusing to issue sign-in codes")
        raise AuthError("Sign-up is not configured on this server yet (SECRET_KEY).", 503)
    methods = delivery_methods()
    if not methods:
        logger.error("No way to email sign-in codes: set SMTP_HOST (or run in Supabase mode)")
        raise AuthError("Email sending is not set up on this server yet. Please contact the site owner.", 503)

    _prune(time.time())
    _throttle(purpose, email)
    chosen = normalize_role(role) if normalize_role(role) in ROLES else "student"
    if purpose == "reset":
        chosen = normalize_role(doc.get("role"))
    jti = uuid.uuid4().hex
    claims = {"sub": email, "kind": "otp", "purpose": purpose, "role": chosen, "jti": jti}
    extra: dict = {}
    for index, method in enumerate(methods):
        backup = methods[index + 1] if index + 1 < len(methods) else None
        try:
            if method == "supabase":
                await _send_with_supabase(email, purpose, chosen)
            else:
                code = f"{secrets.randbelow(10 ** CODE_DIGITS):0{CODE_DIGITS}d}"
                claims["h"] = _code_hash(code, email, purpose, jti)
                if method == "smtp":
                    await _email_code(email, purpose, code)
                else:
                    extra["dev_code"] = code
            claims["via"] = method
            break
        except (SupabaseError, AuthError) as exc:
            claims.pop("h", None)
            if backup:
                logger.warning("Sending the %s code with %s failed (%s); trying %s", purpose, method,
                               getattr(exc, "status", "") or exc.__class__.__name__, backup)
                continue
            _last_sent.pop(f"{purpose}:{email}", None)
            if isinstance(exc, SupabaseError):
                raise _supabase_email_error(exc) from exc
            raise
    challenge = create_access_token(claims, timedelta(minutes=settings.EMAIL_CODE_EXPIRE_MINUTES))
    return {"challenge": challenge, "expires_in": settings.EMAIL_CODE_EXPIRE_MINUTES * 60, **extra}


async def verify_code(challenge: str, code: str) -> dict:
    claims = _claims(challenge, "otp")
    jti, exp = claims["jti"], float(claims["exp"])
    if _attempts.get(jti, 0) >= MAX_ATTEMPTS:
        raise AuthError("Too many wrong codes. Request a new one.", 429)
    code = (code or "").strip()
    email = claims["sub"]
    uid = None

    if claims.get("via") == "supabase":
        session = None
        types = ("email", "signup") if claims["purpose"] == "signup" else ("recovery",)
        for otp_type in types:
            try:
                session = await supabase.verify_email_otp(email, code, otp_type)
                break
            except SupabaseError as exc:
                if exc.status not in (400, 401, 403, 422):
                    raise
        if not session:
            raise _wrong_code(jti, exp)
        uid = (session.get("user") or {}).get("id")
    else:
        if not hmac.compare_digest(claims.get("h", ""), _code_hash(code, email, claims["purpose"], jti)):
            raise _wrong_code(jti, exp)

    _spend(jti, exp)
    verified = create_access_token(
        {"sub": email, "kind": "verified", "purpose": claims["purpose"], "role": claims["role"],
         "jti": uuid.uuid4().hex, "uid": uid},
        VERIFIED_TTL,
    )
    return {"verified": True, "token": verified, "purpose": claims["purpose"], "email": email,
            "role": claims["role"]}


async def complete_signup(token: str, name: str, password: str) -> dict:
    claims = _claims(token, "verified")
    if claims["purpose"] != "signup":
        raise AuthError("Your verification has expired. Start again.", 400)
    name = (name or "").strip()
    if not name:
        raise AuthError("Please enter your name", 400)
    _validate_password(password)
    email, role = claims["sub"], claims.get("role") or "student"
    existing = await get_user_by_email(email)
    if _is_registered(existing):
        raise AuthError("This email is already registered. Sign in with your password.", 409)

    uid = claims.get("uid")
    if not uid and existing and using_supabase():
        uid = str(existing["_id"])  # an earlier Supabase-mailed sign-up left an unconfirmed auth user
    if uid and using_supabase():
        # Supabase already made (and has now confirmed) the auth user: give it the password and profile.
        try:
            await supabase.admin_update_user(uid, {
                "password": password, "email_confirm": True, "user_metadata": {"name": name, "role": role},
            })
        except SupabaseError as exc:
            if exc.status in (400, 422):
                raise AuthError(str(exc), 400) from exc
            raise
        now = datetime.now(timezone.utc).isoformat()
        profile = {
            "_id": uid, "email": email, "name": name, "role": role, "signup_pending": False,
            "created_at": (existing or {}).get("created_at") or now, "updated_at": now,
        }
        profile["profileCompleteness"] = _completeness(profile)
        db = await get_database()
        await db.users.upsert_one(profile)
    else:
        await create_user(name, email, password, role)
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
    if not _is_registered(doc):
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
