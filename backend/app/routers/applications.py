from datetime import datetime, timezone
from typing import Dict, List, Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import Response
from pydantic import BaseModel
from app.database import get_database
from app.dependencies import get_current_user, require_roles
from app.services.ai_assessment_service import (
    analyze_resume_vs_job,
    generate_assessment,
    evaluate_assessment,
    generate_ai_performance_narrative,
    generate_ai_learning_summary,
    enhance_resume_analysis_with_llm,
)
from app.services.skill_profile_service import (
    enrich_application_assessment_report,
    sync_profile_from_report,
)
from app.services.notification_service import create_notification
from app.services.institution_service import notify_matched_institutions, profile_matches_institution
from app.services.placement_suggestion_service import (
    build_suggestion_report,
    build_congratulations_report,
    generate_report_docx,
)
from app.config import settings
from app.services import resume_storage
from app.services.resume_parser import parse_resume

router = APIRouter()

STAGES = ["Applied", "Screening", "Shortlisted", "Interview", "Selected", "Rejected", "Placed"]


class ApplicationStart(BaseModel):
    opportunity_id: str
    name: str
    email: str
    phone: str = ""
    institution_name: str = ""
    college: str = ""
    degree: str = ""
    cgpa: str = ""
    career_goal: str = ""
    technical_skills: List[str] = []
    soft_skills: List[str] = []


class AssessmentAnswers(BaseModel):
    mcq: Dict[str, int] = {}
    coding: Dict[str, str] = {}
    interview: Dict[str, str] = {}


class StageUpdate(BaseModel):
    stage: str
    note: str = ""


def _serialize_application(doc: dict, job: dict = None) -> dict:
    perf = doc.get("performance_report", {})
    return {
        "id": str(doc["_id"]),
        "opportunity_id": doc.get("opportunity_id", ""),
        "student_id": doc.get("student_id", ""),
        "company_id": doc.get("company_id", ""),
        "student_name": doc.get("profile", {}).get("name", ""),
        "student_email": doc.get("profile", {}).get("email", ""),
        "college": doc.get("profile", {}).get("college", ""),
        "degree": doc.get("profile", {}).get("degree", ""),
        "status": doc.get("stage", "Applied"),
        "stage": doc.get("stage", "Applied"),
        "eligible": doc.get("eligible", False),
        "submitted": doc.get("submitted", False),
        "performance_report": perf,
        "overall_score": perf.get("overall_score", 0),
        "match_score": doc.get("resume_analysis", {}).get("match_percentage", 0),
        "skills": doc.get("profile", {}).get("technical_skills", []),
        "job_title": job.get("title", doc.get("job_title", "")) if job else doc.get("job_title", ""),
        "company": job.get("company_name", doc.get("company_name", "")) if job else doc.get("company_name", ""),
        "applied_date": doc.get("created_at", "")[:10],
        "created_at": doc.get("created_at", ""),
        "timeline": doc.get("timeline", []),
        "resume_filename": doc.get("resume_filename", ""),
        "assessment_completed": doc.get("assessment_completed", False),
    }


async def _get_job(db, opportunity_id: str):
    try:
        job = await db.jobs.find_one({"_id": ObjectId(opportunity_id)})
        if job:
            return job
    except Exception:
        pass
    return await db.jobs.find_one({"_id": opportunity_id})


async def _find_student_application(db, application_id: str, student_id: str):
    queries = []
    try:
        queries.append({"_id": ObjectId(application_id), "student_id": student_id})
    except Exception:
        pass
    queries.append({"_id": application_id, "student_id": student_id})
    queries.append({"_id": str(application_id), "student_id": student_id})
    for q in queries:
        app = await db.applications.find_one(q)
        if app:
            return app
    return None


def _app_id_filter(application_id: str) -> dict:
    try:
        return {"_id": ObjectId(application_id)}
    except Exception:
        return {"_id": application_id}


@router.post("/start")
async def start_application(data: ApplicationStart, user=Depends(require_roles("student"))):
    db = await get_database()
    job = await _get_job(db, data.opportunity_id)
    if not job:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    existing = await db.applications.find_one({
        "student_id": user["id"],
        "opportunity_id": data.opportunity_id,
        "submitted": True,
    })
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this opportunity")

    profile_data = data.model_dump()
    if not profile_data.get("institution_name"):
        profile_data["institution_name"] = user.get("institution_name") or user.get("college") or profile_data.get("college", "")
    if not profile_data.get("college"):
        profile_data["college"] = user.get("college") or profile_data.get("institution_name", "")
    if user.get("institution_id"):
        profile_data["institution_id"] = user["institution_id"]

    doc = {
        "student_id": user["id"],
        "opportunity_id": data.opportunity_id,
        "company_id": job.get("company_id", ""),
        "company_name": job.get("company_name", ""),
        "job_title": job.get("title", ""),
        "profile": profile_data,
        "stage": "Draft",
        "submitted": False,
        "eligible": False,
        "assessment_completed": False,
        "timeline": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await db.applications.insert_one(doc)
    return {"application_id": str(result.inserted_id), "status": "draft"}


@router.post("/{application_id}/upload-resume")
async def upload_application_resume(
    application_id: str,
    file: UploadFile = File(...),
    user=Depends(require_roles("student")),
):
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail="File too large")

    if not file.filename or not content:
        raise HTTPException(status_code=400, detail="Please upload your resume file")
    try:
        analysis = parse_resume(content, file.filename, target_role=app.get("job_title", "Software Engineer"))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    stored = resume_storage.save_resume_file(user["id"], file.filename, content)

    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "resume_filename": file.filename,
            "resume_stored": stored.get("stored_filename"),
            "resume_analysis_raw": analysis,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    return {"status": "uploaded", "filename": file.filename, "analysis": analysis}


@router.post("/{application_id}/analyze")
async def analyze_application(application_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    job = await _get_job(db, app["opportunity_id"])
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    raw = app.get("resume_analysis_raw", {})
    resume_skills = raw.get("skills", []) or raw.get("technical_skills", [])
    profile = app.get("profile", {})
    declared = profile.get("technical_skills", [])
    job_skills = job.get("required_skills", [])

    analysis = analyze_resume_vs_job(resume_skills, declared, job_skills, job.get("description", ""))
    raw = app.get("resume_analysis_raw", {})
    raw_text = raw.get("parsed_text_preview", "") or raw.get("raw_text", "")
    if raw_text:
        llm_summary = await enhance_resume_analysis_with_llm(
            raw_text, analysis, app.get("job_title", "Role")
        )
        if llm_summary:
            analysis["ai_summary"] = llm_summary
            analysis["ai_powered"] = True
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {"resume_analysis": analysis, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return analysis


@router.post("/{application_id}/assessment/generate")
async def generate_application_assessment(application_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    job = await _get_job(db, app["opportunity_id"])
    skills = job.get("required_skills", ["Python"]) if job else ["Python"]
    assessment = generate_assessment(skills, job.get("title", "Role") if job else "Role", job.get("description", "") if job else "")

    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {"assessment": assessment, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return assessment


@router.post("/{application_id}/assessment/submit")
async def submit_assessment(
    application_id: str,
    answers: AssessmentAnswers,
    user=Depends(require_roles("student")),
):
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    assessment = app.get("assessment")
    if not assessment:
        raise HTTPException(status_code=400, detail="Assessment not generated")

    report = evaluate_assessment(assessment, answers.model_dump())
    profile = app.get("profile", {})
    job = await _get_job(db, app["opportunity_id"])
    report = enrich_application_assessment_report(report, app, job)
    narrative = await generate_ai_performance_narrative(
        report, app.get("job_title", ""), profile.get("name", "Candidate")
    )
    learning_summary = await generate_ai_learning_summary(
        report, app.get("job_title", ""), profile.get("name", "Candidate")
    )
    report["ai_narrative"] = narrative
    report["ai_learning_summary"] = learning_summary
    report["narrative"] = learning_summary
    now = datetime.now(timezone.utc).isoformat()
    update_fields = {
        "assessment_answers": answers.model_dump(),
        "performance_report": report,
        "eligible": report["eligible"],
        "assessment_completed": True,
        "updated_at": now,
    }

    if not report["eligible"]:
        job = await _get_job(db, app["opportunity_id"])
        suggestion = await build_suggestion_report(app, report, job)
        update_fields["stage"] = "Not Shortlisted"
        update_fields["suggestion_report"] = suggestion
        student_name = profile.get("name", "Student")
        job_title = app.get("job_title", "Role")
        company_name = app.get("company_name", "Company")

        await create_notification(
            user["id"],
            "Placement Suggestion Report",
            f"Your application for {job_title} at {company_name} was not shortlisted. "
            f"An AI skill improvement report has been sent to your account.",
            "Placement",
            {
                "application_id": application_id,
                "report_type": "suggestion",
                "overall_score": report["overall_score"],
                "missing_skills": suggestion.get("missing_skills", []),
            },
        )
        await notify_matched_institutions(
            db,
            profile,
            "Student Needs Skill Support",
            f"{student_name} was not shortlisted for {job_title} at {company_name}. "
            f"AI suggestion report generated (Score: {report['overall_score']}%).",
            "Placement",
            {"application_id": application_id, "student_id": user["id"], "report_type": "suggestion"},
        )
    else:
        update_fields["stage"] = "Assessment Passed"

    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": update_fields},
    )
    await sync_profile_from_report(user["id"], report, application_id)
    return report


@router.get("/{application_id}/report")
async def get_performance_report(application_id: str, user=Depends(get_current_user)):
    db = await get_database()
    try:
        app = await db.applications.find_one({"_id": ObjectId(application_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Application not found")
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    role = user.get("role")
    if role == "student" and app.get("student_id") != user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if role == "company" and app.get("company_id") != user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    return {
        "application_id": application_id,
        "performance_report": app.get("performance_report", {}),
        "resume_analysis": app.get("resume_analysis", {}),
        "profile": app.get("profile", {}),
        "eligible": app.get("eligible", False),
        "submitted": app.get("submitted", False),
    }


@router.post("/{application_id}/finalize")
async def finalize_application(application_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    if not app.get("assessment_completed"):
        raise HTTPException(status_code=400, detail="Complete assessment first")
    if not app.get("eligible"):
        raise HTTPException(status_code=400, detail="Performance does not meet eligibility threshold (65%)")

    now = datetime.now(timezone.utc).isoformat()
    timeline_entry = {"status": "Shortlisted", "date": now[:10], "note": "AI assessment passed — candidate shortlisted"}
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "submitted": True,
            "stage": "Shortlisted",
            "updated_at": now,
        }, "$push": {"timeline": timeline_entry}},
    )
    await db.jobs.update_one(
        {"_id": ObjectId(app["opportunity_id"])},
        {"$inc": {"applicants_count": 1}},
    )

    profile = app.get("profile", {})
    perf = app.get("performance_report", {})
    student_name = profile.get("name", "Student")
    job_title = app.get("job_title", "Role")
    score = perf.get("overall_score", 0)

    congrats_report = build_congratulations_report(app, perf)
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {"congratulations_report": congrats_report}},
    )

    await create_notification(
        app["company_id"],
        "Candidate Shortlisted",
        f"{student_name} was shortlisted for {job_title} with {score}% AI assessment score.",
        "Recruitment",
        {"application_id": application_id, "student_id": user["id"], "score": score, "stage": "Shortlisted"},
    )

    await create_notification(
        user["id"],
        "Congratulations — You Are Shortlisted!",
        f"Great news! You have been shortlisted for {job_title} at {app.get('company_name')} "
        f"with {score}% AI assessment score. Your institution has been notified.",
        "Placement",
        {
            "application_id": application_id,
            "report_type": "congratulations",
            "stage": "Shortlisted",
            "overall_score": score,
        },
    )

    await notify_matched_institutions(
        db,
        profile,
        "Student Shortlisted",
        f"{student_name} was shortlisted at {app.get('company_name')} for {job_title} (Score: {score}%).",
        "Placement",
        {"application_id": application_id, "student_id": user["id"], "stage": "Shortlisted"},
    )

    return {"status": "submitted", "application_id": application_id, "stage": "Shortlisted"}


@router.get("/{application_id}/suggestion-report")
async def download_suggestion_report(application_id: str, user=Depends(get_current_user)):
    db = await get_database()
    try:
        app = await db.applications.find_one({"_id": ObjectId(application_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Application not found")
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    role = user.get("role")
    profile = app.get("profile", {})
    if role == "student" and app.get("student_id") != user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if role == "institution" and not profile_matches_institution(
        profile, user.get("institution", ""), user.get("id", "")
    ):
        raise HTTPException(status_code=403, detail="Not authorized")
    if role == "company" and app.get("company_id") != user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    report = app.get("suggestion_report") or app.get("congratulations_report")
    if not report:
        raise HTTPException(status_code=404, detail="No placement report available for this application")

    docx_bytes = generate_report_docx(report)
    filename = f"hireme_placement_report_{application_id[:8]}.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/my")
async def my_applications(user=Depends(require_roles("student"))):
    db = await get_database()
    cursor = db.applications.find({"student_id": user["id"]}).sort("created_at", -1)
    items = []
    async for doc in cursor:
        job = await _get_job(db, doc.get("opportunity_id", ""))
        items.append(_serialize_application(doc, job))
    return {"applications": items}


@router.get("/company")
async def company_applications(user=Depends(require_roles("company", "industry"))):
    db = await get_database()
    cursor = db.applications.find({"company_id": user["id"], "submitted": True}).sort("created_at", -1)
    items = []
    async for doc in cursor:
        job = await _get_job(db, doc.get("opportunity_id", ""))
        items.append(_serialize_application(doc, job))
    return {"applications": items, "candidates": items}


@router.patch("/{application_id}/stage")
async def update_stage(
    application_id: str,
    data: StageUpdate,
    user=Depends(require_roles("company", "industry")),
):
    if data.stage not in STAGES:
        raise HTTPException(status_code=400, detail=f"Invalid stage. Use: {STAGES}")
    db = await get_database()
    now = datetime.now(timezone.utc).isoformat()
    try:
        app = await db.applications.find_one({"_id": ObjectId(application_id), "company_id": user["id"]})
    except Exception:
        raise HTTPException(status_code=404, detail="Application not found")
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    timeline_entry = {"status": data.stage, "date": now[:10], "note": data.note or f"Status updated to {data.stage}"}
    await db.applications.update_one(
        {"_id": ObjectId(application_id)},
        {"$set": {"stage": data.stage, "updated_at": now}, "$push": {"timeline": timeline_entry}},
    )

    await create_notification(
        app["student_id"],
        "Application Status Updated",
        f"Your application for {app.get('job_title')} is now: {data.stage}",
        "Applications",
        {"application_id": application_id, "stage": data.stage},
    )
    return {"status": "updated", "stage": data.stage}
