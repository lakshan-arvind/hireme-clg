import asyncio
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from fastapi.responses import Response

from app.config import settings
from app.database import get_database, using_supabase
from app.dependencies import require_roles
from app.services import resume_storage
from app.services.resume_parser import parse_resume

router = APIRouter()


async def _file_payload(record: dict) -> dict:
    return {
        "id": record["id"],
        "original_filename": record["original_filename"],
        "size_bytes": record["size_bytes"],
        "content_type": record["content_type"],
        "uploaded_at": record["uploaded_at"],
        "parse_status": record.get("parse_status"),
        **(await resume_storage.signed_urls(record)),
    }


def _parse_or_raise(content: bytes, filename: str, target_role: str) -> dict:
    try:
        return parse_resume(content, filename, target_role=target_role)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.get("/resume")
async def get_my_resume(user=Depends(require_roles("student"))):
    """The signed-in job seeker's latest resume, its analysis and short-lived file links."""
    record = await resume_storage.get_resume_record(user["id"])
    if not record:
        return {"student_id": user["id"], "has_resume": False}
    return {
        "student_id": user["id"],
        "has_resume": True,
        "file": await _file_payload(record),
        "analysis": record.get("analysis"),
    }


@router.get("/resume/files/{resume_id}", include_in_schema=False)
async def download_resume_file(resume_id: str, sig: str = "", download: bool = False):
    """Local-mode signed file link. With Supabase the browser gets Storage signed URLs instead."""
    if using_supabase():
        raise HTTPException(status_code=404, detail="Resume file not found")
    if not resume_storage.verify_local_signature(resume_id, sig):
        raise HTTPException(status_code=403, detail="This resume link has expired")
    record = await resume_storage.get_resume_record_by_id(resume_id)
    content = await resume_storage.read_resume_bytes(record["stored_filename"]) if record else None
    if content is None:
        raise HTTPException(status_code=404, detail="Resume file not found")
    disposition = "attachment" if download else "inline"
    name = record["original_filename"] or "resume"
    return Response(
        content=content,
        media_type=record["content_type"],
        headers={"Content-Disposition": f'{disposition}; filename="{name}"'},
    )


@router.post("/resume/upload")
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Query(default="Software Engineer"),
    user=Depends(require_roles("student")),
):
    """Store the resume privately and run skill extraction (FR-CAN-03/04, FR-RES-01/02)."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required")
    if Path(file.filename).suffix.lower() not in resume_storage.ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Supported formats: pdf, doc, docx")

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    # Parse first: a document that is not a resume is rejected before anything is stored.
    analysis = await asyncio.to_thread(_parse_or_raise, content, file.filename, target_role)
    record = await resume_storage.save_resume_file(user["id"], file.filename, content)
    await resume_storage.save_analysis(user["id"], analysis, record["id"])
    record["parse_status"] = "parsed"

    return {
        "success": True,
        "student_id": user["id"],
        "filename": file.filename,
        "resume_id": record["id"],
        "size_bytes": record["size_bytes"],
        "file": await _file_payload(record),
        "analysis": analysis,
        "parsed_skills": analysis.get("technical_skills", []),
        "ats_score": analysis.get("ats_score"),
    }


@router.post("/resume/reanalyze")
async def reanalyze_resume(
    target_role: str = Query(default="Software Engineer"),
    user=Depends(require_roles("student")),
):
    """Re-run analysis on the stored resume (FR-RES-05 retry)."""
    record = await resume_storage.get_resume_record(user["id"])
    if not record:
        raise HTTPException(status_code=404, detail="No resume uploaded yet")
    content = await resume_storage.read_resume_bytes(record["stored_filename"])
    if content is None:
        raise HTTPException(status_code=404, detail="Resume file is missing. Please upload it again.")
    analysis = await asyncio.to_thread(_parse_or_raise, content, record["original_filename"], target_role)
    await resume_storage.save_analysis(user["id"], analysis, record["id"])
    return {"success": True, "student_id": user["id"], "analysis": analysis, "ats_score": analysis.get("ats_score")}


@router.get("/skill-profile")
async def get_skill_profile_dashboard(user=Depends(require_roles("student"))):
    """Skill matrix, gaps, and course recommendations from the latest skill assessment."""
    db = await get_database()
    doc = await db.users.find_one({"_id": user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "student_id": user["id"],
        "skill_profile": doc.get("skill_profile") or {"technical": [], "soft": [], "domain": []},
        "skill_gaps": doc.get("skill_gaps", []),
        "course_recommendations": doc.get("course_recommendations", []),
        "last_assessment_score": doc.get("last_assessment_score"),
        "last_assessment_at": doc.get("last_assessment_at"),
        "last_assessment_session_id": doc.get("last_assessment_session_id"),
    }
