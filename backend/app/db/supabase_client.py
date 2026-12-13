"""Thin async client for the Supabase REST surfaces the backend uses.

* PostgREST (``/rest/v1``)  - table reads/writes, authenticated with the
  service-role key so the backend is the trusted business-logic layer
  (RLS still protects any direct browser access).
* GoTrue   (``/auth/v1``)  - sign-in, admin user creation, token checks.
* Storage  (``/storage/v1``) - private resume bucket and signed URLs.

httpx is used directly instead of supabase-py so every call is async, has a
timeout, and surfaces errors as :class:`SupabaseError` with the HTTP status.
"""
from __future__ import annotations

import logging
from typing import Any, Optional
from urllib.parse import quote

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class SupabaseError(RuntimeError):
    def __init__(self, message: str, status: int = 0, payload: Any = None):
        super().__init__(message)
        self.status = status
        self.payload = payload


def _error_message(response: httpx.Response) -> str:
    try:
        body = response.json()
    except ValueError:
        return response.text[:300] or f"HTTP {response.status_code}"
    if isinstance(body, dict):
        return str(
            body.get("message")
            or body.get("msg")
            or body.get("error_description")
            or body.get("error")
            or body
        )[:300]
    return str(body)[:300]


class SupabaseClient:
    def __init__(self) -> None:
        self.base_url = settings.SUPABASE_URL.rstrip("/")
        self._http: Optional[httpx.AsyncClient] = None

    # ------------------------------------------------------------------ infra
    @property
    def http(self) -> httpx.AsyncClient:
        if self._http is None or self._http.is_closed:
            self._http = httpx.AsyncClient(timeout=settings.SUPABASE_TIMEOUT_S)
        return self._http

    async def close(self) -> None:
        if self._http is not None and not self._http.is_closed:
            await self._http.aclose()

    def _service_headers(self, extra: Optional[dict] = None) -> dict:
        key = settings.SUPABASE_SERVICE_ROLE_KEY
        headers = {"apikey": key, "Authorization": f"Bearer {key}"}
        if extra:
            headers.update(extra)
        return headers

    def _anon_key(self) -> str:
        return settings.SUPABASE_ANON_KEY or settings.SUPABASE_SERVICE_ROLE_KEY

    async def _request(self, method: str, url: str, **kwargs) -> httpx.Response:
        try:
            response = await self.http.request(method, url, **kwargs)
        except httpx.HTTPError as exc:
            raise SupabaseError(f"Supabase is unreachable: {exc.__class__.__name__}", 0) from exc
        if response.status_code >= 400:
            raise SupabaseError(_error_message(response), response.status_code, response.text)
        return response

    # -------------------------------------------------------------- PostgREST
    async def select(
        self,
        table: str,
        params: list[tuple[str, str]],
        count: bool = False,
    ) -> tuple[list[dict], Optional[int]]:
        headers = self._service_headers({"Accept": "application/json"})
        if count:
            headers["Prefer"] = "count=exact"
        response = await self._request(
            "GET", f"{self.base_url}/rest/v1/{table}", params=params, headers=headers
        )
        total = None
        if count:
            content_range = response.headers.get("content-range", "")
            if "/" in content_range:
                tail = content_range.rsplit("/", 1)[1]
                total = int(tail) if tail.isdigit() else None
        return response.json(), total

    async def insert(self, table: str, rows: list[dict], upsert: bool = False) -> list[dict]:
        prefer = "return=representation"
        if upsert:
            prefer += ",resolution=merge-duplicates"
        response = await self._request(
            "POST",
            f"{self.base_url}/rest/v1/{table}",
            json=rows,
            headers=self._service_headers({"Prefer": prefer, "Content-Type": "application/json"}),
        )
        return response.json()

    async def update(self, table: str, params: list[tuple[str, str]], values: dict) -> list[dict]:
        response = await self._request(
            "PATCH",
            f"{self.base_url}/rest/v1/{table}",
            params=params,
            json=values,
            headers=self._service_headers({"Prefer": "return=representation", "Content-Type": "application/json"}),
        )
        return response.json()

    async def delete(self, table: str, params: list[tuple[str, str]]) -> list[dict]:
        response = await self._request(
            "DELETE",
            f"{self.base_url}/rest/v1/{table}",
            params=params,
            headers=self._service_headers({"Prefer": "return=representation"}),
        )
        return response.json()

    # ------------------------------------------------------------------ Auth
    async def sign_in_with_password(self, email: str, password: str) -> dict:
        response = await self._request(
            "POST",
            f"{self.base_url}/auth/v1/token",
            params={"grant_type": "password"},
            json={"email": email, "password": password},
            headers={"apikey": self._anon_key(), "Content-Type": "application/json"},
        )
        return response.json()

    async def refresh_session(self, refresh_token: str) -> dict:
        response = await self._request(
            "POST",
            f"{self.base_url}/auth/v1/token",
            params={"grant_type": "refresh_token"},
            json={"refresh_token": refresh_token},
            headers={"apikey": self._anon_key(), "Content-Type": "application/json"},
        )
        return response.json()

    async def get_auth_user(self, access_token: str) -> dict:
        response = await self._request(
            "GET",
            f"{self.base_url}/auth/v1/user",
            headers={"apikey": self._anon_key(), "Authorization": f"Bearer {access_token}"},
        )
        return response.json()

    async def admin_create_user(self, email: str, password: str, metadata: dict) -> dict:
        response = await self._request(
            "POST",
            f"{self.base_url}/auth/v1/admin/users",
            json={
                "email": email,
                "password": password,
                # Accounts are usable straight away; turn on email confirmation in
                # Supabase Auth settings and drop this flag if verification is required.
                "email_confirm": True,
                "user_metadata": metadata,
            },
            headers=self._service_headers({"Content-Type": "application/json"}),
        )
        return response.json()

    async def send_email_otp(self, email: str, metadata: Optional[dict] = None) -> None:
        """Supabase Auth emails a one-time code ({{ .Token }} in the "Magic Link" / "Confirm signup"
        templates). A new address becomes an unconfirmed auth user until the code is verified."""
        await self._request(
            "POST",
            f"{self.base_url}/auth/v1/otp",
            json={"email": email, "create_user": True, "data": metadata or {}},
            headers={"apikey": self._anon_key(), "Content-Type": "application/json"},
        )

    async def send_recovery_otp(self, email: str) -> None:
        """Supabase Auth emails a password-reset code ({{ .Token }} in the "Reset Password" template)."""
        await self._request(
            "POST",
            f"{self.base_url}/auth/v1/recover",
            json={"email": email},
            headers={"apikey": self._anon_key(), "Content-Type": "application/json"},
        )

    async def verify_email_otp(self, email: str, token: str, otp_type: str) -> dict:
        """Check a code Supabase emailed. Returns the session (with ``user``) on success."""
        response = await self._request(
            "POST",
            f"{self.base_url}/auth/v1/verify",
            json={"type": otp_type, "email": email, "token": token},
            headers={"apikey": self._anon_key(), "Content-Type": "application/json"},
        )
        return response.json()

    async def admin_update_user(self, user_id: str, attributes: dict) -> dict:
        """Set a user's password / metadata / confirmation with the service-role admin API."""
        response = await self._request(
            "PUT",
            f"{self.base_url}/auth/v1/admin/users/{user_id}",
            json=attributes,
            headers=self._service_headers({"Content-Type": "application/json"}),
        )
        return response.json()

    async def admin_delete_user(self, user_id: str) -> None:
        await self._request(
            "DELETE",
            f"{self.base_url}/auth/v1/admin/users/{user_id}",
            headers=self._service_headers(),
        )

    async def sign_out(self, access_token: str) -> None:
        # scope=local ends only this session. GoTrue's default ("global") would
        # revoke every session of the user, signing them out of all other tabs
        # and devices too.
        await self._request(
            "POST",
            f"{self.base_url}/auth/v1/logout",
            params={"scope": "local"},
            headers={"apikey": self._anon_key(), "Authorization": f"Bearer {access_token}"},
        )

    # --------------------------------------------------------------- Storage
    def _object_url(self, bucket: str, path: str) -> str:
        return f"{self.base_url}/storage/v1/object/{bucket}/{quote(path)}"

    async def upload_object(self, bucket: str, path: str, content: bytes, content_type: str) -> None:
        await self._request(
            "POST",
            self._object_url(bucket, path),
            content=content,
            headers=self._service_headers({"Content-Type": content_type, "x-upsert": "true"}),
        )

    async def download_object(self, bucket: str, path: str) -> bytes:
        response = await self._request("GET", self._object_url(bucket, path), headers=self._service_headers())
        return response.content

    async def delete_object(self, bucket: str, path: str) -> None:
        await self._request(
            "DELETE",
            f"{self.base_url}/storage/v1/object/{bucket}",
            json={"prefixes": [path]},
            headers=self._service_headers({"Content-Type": "application/json"}),
        )

    async def create_signed_url(
        self, bucket: str, path: str, expires_in: int = 300, download: Optional[str] = None
    ) -> str:
        response = await self._request(
            "POST",
            f"{self.base_url}/storage/v1/object/sign/{bucket}/{quote(path)}",
            json={"expiresIn": expires_in},
            headers=self._service_headers({"Content-Type": "application/json"}),
        )
        signed = response.json().get("signedURL") or response.json().get("signedUrl") or ""
        url = f"{self.base_url}/storage/v1{signed}" if signed.startswith("/") else signed
        if download is not None:
            url += ("&" if "?" in url else "?") + "download=" + quote(download)
        return url


supabase = SupabaseClient()
