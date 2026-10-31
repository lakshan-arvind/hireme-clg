"""Resume files and their metadata.

* Metadata (owner, file name, size, parse status, latest analysis) is a row in
  the ``resumes`` table.
* File bytes go to the private Supabase Storage bucket ``SUPABASE_RESUME_BUCKET``
  under ``<user_id>/<uuid>.<ext>``; browsers only ever get short-lived signed URLs.
* In local (offline) mode the bytes are written under ``RESUME_UPLOAD_DIR`` and
  links are signed with a short-lived HS256 token instead.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Optional

from jose import JWTError, jwt

from app.config import settings
from app.database import get_database, using_supabase
from app.db.supabase_client import SupabaseError, supabase

SIGNED_URL_TTL_S = 300

CONTENT_TYPES = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}
ALLOWED_EXTENSIONS = set(CONTENT_TYPES)


def guess_content_type(filename: str) -> str:
    return CONTENT_TYPES.get(Path(filename).suffix.lower(), "application/octet-stream")


def _upload_dir() -> Path:
    path = Path(settings.RESUME_UPLOAD_DIR)
    path.mkdir(parents=True, exist_ok=True)
    return path


def _local_path(storage_path: str) -> Optional[Path]:
    root = _upload_dir().resolve()
    path = (root / storage_path).resolve()
    if root not in path.parents:  # never serve anything outside the upload dir
        return None
    return path


def _record(doc: dict) -> dict[str, Any]:
    return {
        "id": str(doc["_id"]),
        "student_id": doc.get("user_id", ""),
        "original_filename": doc.get("file_name", ""),
        "stored_filename": doc.get("storage_path", ""),
        "size_bytes": doc.get("size_bytes", 0),
        "content_type": doc.get("content_type", "application/octet-stream"),
        "uploaded_at": doc.get("uploaded_at", ""),
        "parse_status": doc.get("parse_status", "pending"),
        "analysis": doc.get("analysis"),
    }


async def save_resume_file(student_id: str, filename: str, content: bytes) -> dict[str, Any]:
    ext = Path(filename).suffix.lower() or ".pdf"
    storage_path = f"{student_id}/{uuid.uuid4().hex}{ext}"
    content_type = guess_content_type(filename)

    if using_supabase():
        await supabase.upload_object(settings.SUPABASE_RESUME_BUCKET, storage_path, content, content_type)
    else:
        path = _local_path(storage_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)

    doc = {
        "user_id": student_id,
        "storage_path": storage_path,
        "file_name": filename,
        "content_type": content_type,
        "size_bytes": len(content),
        "parse_status": "uploaded",
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
    }
    db = await get_database()
    await db.resumes.insert_one(doc)
    return _record(doc)


async def get_resume_record(student_id: str) -> Optional[dict[str, Any]]:
    """The student's most recent resume."""
    db = await get_database()
    docs = await db.resumes.find({"user_id": student_id}).sort("uploaded_at", -1).limit(1).to_list()
    return _record(docs[0]) if docs else None


async def get_resume_record_by_id(resume_id: str) -> Optional[dict[str, Any]]:
    db = await get_database()
    doc = await db.resumes.find_one({"_id": resume_id})
    return _record(doc) if doc else None


async def get_resume_record_by_path(storage_path: str) -> Optional[dict[str, Any]]:
    db = await get_database()
    doc = await db.resumes.find_one({"storage_path": storage_path})
    return _record(doc) if doc else None


async def read_resume_bytes(storage_path: str) -> Optional[bytes]:
    if not storage_path:
        return None
    if using_supabase():
        try:
            return await supabase.download_object(settings.SUPABASE_RESUME_BUCKET, storage_path)
        except SupabaseError as exc:
            if exc.status in (400, 404):
                return None
            raise
    path = _local_path(storage_path)
    return path.read_bytes() if path and path.is_file() else None


async def save_analysis(student_id: str, analysis: dict[str, Any], resume_id: Optional[str] = None) -> None:
    db = await get_database()
    if resume_id is None:
        latest = await get_resume_record(student_id)
        if not latest:
            return
        resume_id = latest["id"]
    status = "parsed" if (analysis or {}).get("resume_validation", {}).get("is_resume", True) else "rejected"
    await db.resumes.update_one(
        {"_id": resume_id, "user_id": student_id},
        {"$set": {"analysis": analysis, "parse_status": status, "analyzed_at": datetime.now(timezone.utc).isoformat()}},
    )


# ---------------------------------------------------------------- signed links
def _local_signature(resume_id: str) -> str:
    exp = datetime.now(timezone.utc) + timedelta(seconds=SIGNED_URL_TTL_S)
    return jwt.encode({"rid": resume_id, "exp": exp, "typ": "resume"}, settings.SECRET_KEY, algorithm="HS256")


def verify_local_signature(resume_id: str, sig: str) -> bool:
    try:
        payload = jwt.decode(sig, settings.SECRET_KEY, algorithms=["HS256"])
    except JWTError:
        return False
    return payload.get("typ") == "resume" and payload.get("rid") == resume_id


async def signed_urls(record: dict[str, Any]) -> dict[str, str]:
    """Short-lived ``preview_url`` / ``download_url`` for a resume record."""
    if using_supabase():
        bucket = settings.SUPABASE_RESUME_BUCKET
        path = record["stored_filename"]
        preview = await supabase.create_signed_url(bucket, path, SIGNED_URL_TTL_S)
        download = await supabase.create_signed_url(
            bucket, path, SIGNED_URL_TTL_S, download=record.get("original_filename") or ""
        )
        return {"preview_url": preview, "download_url": download}
    sig = _local_signature(record["id"])
    base = f"{settings.API_V1_STR}/students/resume/files/{record['id']}?sig={sig}"
    return {"preview_url": base, "download_url": f"{base}&download=true"}
