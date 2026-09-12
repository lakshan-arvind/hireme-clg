from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.services.auth_service import decode_token, get_user_by_id

security = HTTPBearer(auto_error=False)

ROLE_ALIASES = {
    "industry": "company",
    "company": "company",
}


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    payload = decode_token(credentials.credentials)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )
    user = await get_user_by_id(payload.get("sub"))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    # Prefer DB role; fall back to JWT claim if legacy records omit role
    token_role = payload.get("role")
    db_role = user.get("role") or token_role or ""
    user["role"] = ROLE_ALIASES.get(str(db_role).lower(), str(db_role).lower())
    return user


async def get_optional_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    if not credentials or not credentials.credentials:
        return None
    payload = decode_token(credentials.credentials)
    if not payload:
        return None
    return await get_user_by_id(payload.get("sub"))


def require_roles(*roles: str):
    allowed = {ROLE_ALIASES.get(r.lower(), r.lower()) for r in roles}

    async def checker(user=Depends(get_current_user)):
        raw_role = str(user.get("role", "")).lower()
        user_role = ROLE_ALIASES.get(raw_role, raw_role)
        if user_role not in allowed:
            needed = ", ".join(sorted(allowed))
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Insufficient permissions. Required role(s): {needed}. "
                    f"You are signed in as '{user_role or 'unknown'}'. "
                    "Sign out and sign in again with the correct role from the login dropdown."
                ),
            )
        return user

    return checker
