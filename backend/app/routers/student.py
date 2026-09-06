from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional

from app.config import settings
from app.services.resume_parser import parse_resume
from app.services import resume_storage

router = APIRouter()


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
async def download_resume_file(stored_filename: str):
    """Serve uploaded resume file for preview/download."""
    file_path = resume_storage.get_resume_file_path(stored_filename)
    if not file_path:
        raise HTTPException(status_code=404, detail="Resume file not found")

    record_meta = resume_storage.get_resume_record_by_filename(stored_filename)
    media_type = record_meta.get("content_type", "application/octet-stream") if record_meta else "application/octet-stream"
    return FileResponse(path=file_path, media_type=media_type, filename=record_meta.get("original_filename") if record_meta else stored_filename)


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
        analysis = parse_resume(content, file.filename, target_role=target_role)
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
    analysis = parse_resume(content, record["original_filename"], target_role=target_role)
    resume_storage.save_analysis(student_id, analysis)

    return {
        "success": True,
        "student_id": student_id,
        "analysis": analysis,
        "ats_score": analysis.get("ats_score"),
    }
