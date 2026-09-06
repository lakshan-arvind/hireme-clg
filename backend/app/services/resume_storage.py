import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from app.config import settings


def _upload_dir() -> Path:
    path = Path(settings.RESUME_UPLOAD_DIR)
    path.mkdir(parents=True, exist_ok=True)
    return path


def _metadata_path() -> Path:
    return _upload_dir() / "metadata.json"


def _load_metadata() -> dict[str, Any]:
    meta_path = _metadata_path()
    if not meta_path.exists():
        return {"resumes": {}}
    with meta_path.open("r", encoding="utf-8") as f:
        return json.load(f)


def _save_metadata(data: dict[str, Any]) -> None:
    with _metadata_path().open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def save_resume_file(student_id: str, filename: str, content: bytes) -> dict[str, Any]:
    ext = Path(filename).suffix.lower() or ".pdf"
    file_id = f"{student_id}_{uuid.uuid4().hex[:10]}{ext}"
    file_path = _upload_dir() / file_id
    file_path.write_bytes(content)

    record = {
        "id": file_id,
        "student_id": student_id,
        "original_filename": filename,
        "stored_filename": file_id,
        "size_bytes": len(content),
        "content_type": _guess_content_type(ext),
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
    }

    metadata = _load_metadata()
    metadata.setdefault("resumes", {})[student_id] = record
    _save_metadata(metadata)
    return record


def get_resume_record(student_id: str) -> Optional[dict[str, Any]]:
    metadata = _load_metadata()
    return metadata.get("resumes", {}).get(student_id)


def get_resume_file_path(stored_filename: str) -> Optional[Path]:
    path = _upload_dir() / stored_filename
    return path if path.exists() else None


def save_analysis(student_id: str, analysis: dict[str, Any]) -> None:
    metadata = _load_metadata()
    record = metadata.get("resumes", {}).get(student_id)
    if not record:
        return
    record["analysis"] = analysis
    record["analyzed_at"] = datetime.now(timezone.utc).isoformat()
    _save_metadata(metadata)


def get_analysis(student_id: str) -> Optional[dict[str, Any]]:
    record = get_resume_record(student_id)
    return record.get("analysis") if record else None


def get_resume_record_by_filename(stored_filename: str) -> Optional[dict[str, Any]]:
    metadata = _load_metadata()
    for record in metadata.get("resumes", {}).values():
        if record.get("stored_filename") == stored_filename:
            return record
    return None


def _guess_content_type(ext: str) -> str:
    mapping = {
        ".pdf": "application/pdf",
        ".doc": "application/msword",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
    return mapping.get(ext, "application/octet-stream")
