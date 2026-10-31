from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.db.supabase_client import SupabaseError
from app.services.auth_service import get_user_by_id, normalize_role, resolve_token_subject

security = HTTPBearer(auto_error=False)


async def _user_from_credentials(credentials: HTTPAuthorizationCredentials | None):
    if not credentials or not credentials.credentials:
        return None, "Not authenticated"
    try:
        user_id = await resolve_token_subject(credentials.credentials)
    except SupabaseError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is unavailable. Try again shortly.",
        )
    if not user_id:
        return None, "Invalid or expired token"
    user = await get_user_by_id(user_id)
    if not user:
        return None, "User not found"
    user["role"] = normalize_role(user.get("role"))
    return user, None


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user, error = await _user_from_credentials(credentials)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=error)
    return user


async def get_optional_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user, _ = await _user_from_credentials(credentials)
    return user


def require_roles(*roles: str):
    allowed = {normalize_role(r) for r in roles}

    async def checker(user=Depends(get_current_user)):
        user_role = normalize_role(user.get("role"))
        if user_role not in allowed:
            needed = ", ".join(sorted(allowed))
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Insufficient permissions. Required role(s): {needed}. "
                    f"You are signed in as '{user_role or 'unknown'}'."
                ),
            )
        return user

    return checker
