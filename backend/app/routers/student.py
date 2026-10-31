import asyncio
from bson import ObjectId
from fastapi import APIRouter, UploadFile, File, HTTPException, Query, Depends
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional

from app.config import settings
from app.dependencies import require_roles
from app.database import get_database
from app.services.resume_parser import parse_resume
from app.services import resume_storage

router = APIRouter()


async def _get_user_doc(user_id: str):
    db = await get_database()
    try:
        doc = await db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        doc = None
    if not doc:
        doc = await db.users.find_one({"_id": user_id})
    return doc


class StudentProfile(BaseModel):
    name: str
    department: str
    academic_year: str
    technical_skills: List[str]
    career_goals: List[str]
    dream_companies: List[str]


@router.get("/profile/{student_id}")
async def get_student_profile(student_id: str):
    """Fetch comprehensive student profile (FRD FR-03)."""
    return {
        "student_id": student_id,
        "name": "Rahul Sharma",
        "department": "Computer Science & Engineering",
        "academic_year": "4th Year (2026)",
        "technical_skills": ["Python", "FastAPI", "React.js", "Docker", "PyTorch"],
        "verified_score": 92,
        "digital_portfolio_url": f"https://hireme.ai/portfolio/{student_id}",
    }


@router.get("/resume/{student_id}")
async def get_resume(student_id: str):
    """Get uploaded resume metadata and latest AI analysis."""
    record = resume_storage.get_resume_record(student_id)
    if not record:
        return {"student_id": student_id, "has_resume": False}

    return {
        "student_id": student_id,
        "has_resume": True,
        "file": {
            "id": record["id"],
            "original_filename": record["original_filename"],
            "size_bytes": record["size_bytes"],
            "uploaded_at": record["uploaded_at"],
            "file_url": f"{settings.API_V1_STR}/students/resume/files/{record['stored_filename']}",
        },
        "analysis": record.get("analysis"),
    }


@router.get("/resume/files/{stored_filename}")
async def download_resume_file(stored_filename: str, download: bool = False):
    """Serve resume inline for preview; use ?download=true to force attachment."""
    file_path = resume_storage.get_resume_file_path(stored_filename)
    if not file_path:
        raise HTTPException(status_code=404, detail="Resume file not found")

    record_meta = resume_storage.get_resume_record_by_filename(stored_filename)
    media_type = record_meta.get("content_type", "application/octet-stream") if record_meta else "application/octet-stream"
    original = (record_meta.get("original_filename") if record_meta else stored_filename) or stored_filename
    disposition = "attachment" if download else "inline"
    return FileResponse(
        path=file_path,
        media_type=media_type,
        headers={"Content-Disposition": f'{disposition}; filename="{original}"'},
    )


@router.post("/resume/upload")
async def upload_resume(
    file: UploadFile = File(...),
    student_id: str = Query(default="usr_stu_001"),
    target_role: str = Query(default="Software Engineer"),
):
    """
    Upload resume, store file, and run AI parsing (FRD FR-04 & FR-05).
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required")

    ext = file.filename.lower().rsplit(".", 1)[-1] if "." in file.filename else ""
    if ext not in {"pdf", "doc", "docx"}:
        raise HTTPException(status_code=400, detail="Supported formats: pdf, doc, docx")

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    try:
        analysis = await asyncio.to_thread(parse_resume, content, file.filename, target_role=target_role)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    record = resume_storage.save_resume_file(student_id, file.filename, content)
    resume_storage.save_analysis(student_id, analysis)

    return {
        "success": True,
        "student_id": student_id,
        "filename": file.filename,
        "stored_filename": record["stored_filename"],
        "file_url": f"{settings.API_V1_STR}/students/resume/files/{record['stored_filename']}",
        "size_bytes": record["size_bytes"],
        "analysis": analysis,
        "parsed_skills": analysis.get("technical_skills", []),
        "experience_years": 1.0,
        "extracted_education": analysis.get("education", [{}])[0].get("degree", ""),
        "ats_score": analysis.get("ats_score"),
    }


@router.get("/skill-profile")
async def get_skill_profile_dashboard(user=Depends(require_roles("student"))):
    """Skill matrix, gaps, and course recommendations from latest skill assessment."""
    doc = await _get_user_doc(user["id"])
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


@router.post("/resume/{student_id}/reanalyze")
async def reanalyze_resume(student_id: str, target_role: str = Query(default="Software Engineer")):
    """Re-run ATS analysis on the stored resume."""
    record = resume_storage.get_resume_record(student_id)
    if not record:
        raise HTTPException(status_code=404, detail="No resume uploaded for this student")

    file_path = resume_storage.get_resume_file_path(record["stored_filename"])
    if not file_path:
        raise HTTPException(status_code=404, detail="Resume file missing on server")

    content = file_path.read_bytes()
    try:
        analysis = await asyncio.to_thread(parse_resume, content, record["original_filename"], target_role=target_role)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    resume_storage.save_analysis(student_id, analysis)

    return {
        "success": True,
        "student_id": student_id,
        "analysis": analysis,
        "ats_score": analysis.get("ats_score"),
    }
