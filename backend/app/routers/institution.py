from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from app.database import get_database
from app.dependencies import require_roles
from app.services.institution_service import (
    profile_matches_institution,
    resolve_institution_name,
    student_matches_institution,
    serialize_institution_student,
)
from app.services.notification_service import create_notification
from app.services.placement_suggestion_service import build_suggestion_report, generate_report_docx

router = APIRouter()


@router.get("/registry")
async def list_registered_institutions():
    """Public list of institutions registered on HireMe (for student signup dropdown)."""
    db = await get_database()
    cursor = db.users.find({"role": "institution"}).sort("institution", 1)
    institutions = []
    async for doc in cursor:
        name = (doc.get("institution") or doc.get("name") or "").strip()
        if not name:
            continue
        institutions.append({
            "id": str(doc["_id"]),
            "name": name,
            "location": doc.get("location", "India"),
        })
    return {"institutions": institutions, "total": len(institutions)}


@router.get("/students")
async def list_institution_students(user=Depends(require_roles("institution"))):
    """Students registered under this institution account."""
    db = await get_database()
    cursor = db.users.find({"role": "student"}).sort("name", 1)
    students = []
    async for doc in cursor:
        if not student_matches_institution(doc, user):
            continue
        students.append(await serialize_institution_student(db, doc))
    return {"students": students, "total": len(students)}


@router.get("/students/{student_id}")
async def get_institution_student(student_id: str, user=Depends(require_roles("institution"))):
    db = await get_database()
    try:
        doc = await db.users.find_one({"_id": ObjectId(student_id), "role": "student"})
    except Exception:
        doc = await db.users.find_one({"_id": student_id, "role": "student"})
    if not doc:
        raise HTTPException(status_code=404, detail="Student not found")
    if not student_matches_institution(doc, user):
        raise HTTPException(status_code=403, detail="Not authorized for this student")
    student = await serialize_institution_student(db, doc)
    student["readinessDetails"] = {
        "resumeStatus": "Uploaded" if student.get("profileCompleteness", 0) > 40 else "Draft",
        "assessmentScore": student.get("skillScore", 0),
        "mockInterviews": student.get("assessedCount", 0),
        "projectsCompleted": 0,
        "certifications": 0,
    }
    student["skillGaps"] = []
    student["strengths"] = student.get("skills", [])[:5]
    student["recentActivity"] = []
    return {"student": student}


def _serialize_placement(doc: dict) -> dict:
    profile = doc.get("profile", {})
    perf = doc.get("performance_report", {})
    resume_analysis = doc.get("resume_analysis", {})
    suggestion = doc.get("suggestion_report", {})
    stage = doc.get("stage", "Applied")
    shortlisted = stage == "Shortlisted" or (doc.get("submitted") and doc.get("eligible"))

    return {
        "id": str(doc["_id"]),
        "student_id": doc.get("student_id", ""),
        "student_name": profile.get("name", ""),
        "student_email": profile.get("email", ""),
        "institution_name": resolve_institution_name(profile),
        "degree": profile.get("degree", ""),
        "company": doc.get("company_name", ""),
        "job_title": doc.get("job_title", ""),
        "stage": stage,
        "shortlisted": shortlisted,
        "eligible": doc.get("eligible", False),
        "submitted": doc.get("submitted", False),
        "overall_score": perf.get("overall_score", 0),
        "missing_skills": suggestion.get("missing_skills") or resume_analysis.get("missing_skills", []),
        "improvements": perf.get("improvements", []),
        "recommendations": suggestion.get("recommendations", []),
        "ai_narrative": perf.get("ai_narrative", ""),
        "has_suggestion_report": bool(suggestion),
        "has_congratulations": bool(doc.get("congratulations_report")),
        "applied_date": doc.get("created_at", "")[:10],
        "assessment_completed": doc.get("assessment_completed", False),
        "suggestion_preview": (suggestion.get("report_text") or "")[:300],
    }


@router.get("/dashboard/{institution_id}")
async def get_institution_dashboard(institution_id: str, user=Depends(require_roles("institution"))):
    db = await get_database()
    institution_name = user.get("institution", "")
    institution_id = user.get("id", "")
    total_apps = 0
    shortlisted = 0
    placed = 0
    not_shortlisted = 0

    cursor = db.applications.find({"assessment_completed": True})
    async for doc in cursor:
        if not profile_matches_institution(doc.get("profile", {}), institution_name, institution_id):
            continue
        total_apps += 1
        stage = doc.get("stage", "")
        if stage == "Shortlisted" or (doc.get("submitted") and doc.get("eligible")):
            shortlisted += 1
        if stage == "Placed":
            placed += 1
        if stage == "Not Shortlisted" or (doc.get("assessment_completed") and not doc.get("eligible")):
            not_shortlisted += 1

    active_jobs = await db.jobs.count_documents({"status": "Active"})
    student_count = 0
    student_cursor = db.users.find({"role": "student"})
    async for student_doc in student_cursor:
        if student_matches_institution(student_doc, user):
            student_count += 1

    return {
        "institution_id": institution_id,
        "total_students": student_count,
        "placement_rate": round((placed / max(total_apps, 1)) * 100, 1),
        "skill_gap_alerts": not_shortlisted,
        "active_job_openings": active_jobs,
        "total_applications": total_apps,
        "shortlisted": shortlisted,
        "placed": placed,
    }


@router.get("/opportunities")
async def list_institution_opportunities(user=Depends(require_roles("institution"))):
    db = await get_database()
    cursor = db.jobs.find({"status": "Active"}).sort("created_at", -1)
    opportunities = []
    async for doc in cursor:
        opportunities.append({
            "id": str(doc["_id"]),
            "title": doc.get("title", ""),
            "company": doc.get("company_name", ""),
            "location": doc.get("location", ""),
            "work_mode": doc.get("work_mode", ""),
            "classification": doc.get("classification", ""),
            "required_skills": doc.get("required_skills", []),
            "deadline": doc.get("deadline", ""),
            "applicants_count": doc.get("applicants_count", 0),
            "salary": doc.get("salary", ""),
            "created_at": doc.get("created_at", ""),
        })
    return {"opportunities": opportunities, "total": len(opportunities)}


@router.get("/applications")
async def list_institution_applications(user=Depends(require_roles("institution"))):
    db = await get_database()
    institution_name = user.get("institution", "")
    institution_id = user.get("id", "")
    cursor = db.applications.find({"submitted": True}).sort("created_at", -1)
    items = []
    async for doc in cursor:
        profile = doc.get("profile", {})
        if not profile_matches_institution(profile, institution_name, institution_id):
            continue
        perf = doc.get("performance_report", {})
        items.append({
            "id": str(doc["_id"]),
            "student_name": profile.get("name", ""),
            "student_email": profile.get("email", ""),
            "institution_name": resolve_institution_name(profile),
            "college": profile.get("college", ""),
            "degree": profile.get("degree", ""),
            "company": doc.get("company_name", ""),
            "job_title": doc.get("job_title", ""),
            "stage": doc.get("stage", "Applied"),
            "overall_score": perf.get("overall_score", 0),
            "eligible": doc.get("eligible", False),
            "applied_date": doc.get("created_at", "")[:10],
            "skills": profile.get("technical_skills", []),
        })
    return {"applications": items, "total": len(items)}


@router.get("/placements")
async def list_placements(user=Depends(require_roles("institution"))):
    """Track all student placement activity — companies approached, shortlist status, skill gaps."""
    db = await get_database()
    institution_name = user.get("institution", "")
    institution_id = user.get("id", "")
    cursor = db.applications.find({"assessment_completed": True}).sort("created_at", -1)
    items = []
    async for doc in cursor:
        profile = doc.get("profile", {})
        if not profile_matches_institution(profile, institution_name, institution_id):
            continue
        items.append(_serialize_placement(doc))
    return {"placements": items, "total": len(items)}


@router.post("/placements/{application_id}/send-report")
async def send_placement_report(application_id: str, user=Depends(require_roles("institution"))):
    """Regenerate and send AI suggestion/congratulations report to the student."""
    db = await get_database()
    institution_name = user.get("institution", "")
    institution_id = user.get("id", "")
    try:
        app = await db.applications.find_one({"_id": ObjectId(application_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Application not found")
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    profile = app.get("profile", {})
    if not profile_matches_institution(profile, institution_name, institution_id):
        raise HTTPException(status_code=403, detail="Not authorized for this student")

    perf = app.get("performance_report", {})
    student_id = app.get("student_id", "")
    student_name = profile.get("name", "Student")
    job_title = app.get("job_title", "Role")
    company = app.get("company_name", "Company")

    if app.get("submitted") and app.get("eligible"):
        from app.services.placement_suggestion_service import build_congratulations_report
        report = build_congratulations_report(app, perf)
        await db.applications.update_one(
            {"_id": ObjectId(application_id)},
            {"$set": {"congratulations_report": report}},
        )
        await create_notification(
            student_id,
            "Congratulations — You Are Shortlisted!",
            f"Your institution shared a shortlist congratulations message for {job_title} at {company}.",
            "Placement",
            {"application_id": application_id, "report_type": "congratulations", "stage": "Shortlisted"},
        )
        return {"status": "sent", "report_type": "congratulations"}

    job = None
    if app.get("opportunity_id"):
        try:
            job = await db.jobs.find_one({"_id": ObjectId(app["opportunity_id"])})
        except Exception:
            job = None
    suggestion = await build_suggestion_report(app, perf, job)
    await db.applications.update_one(
        {"_id": ObjectId(application_id)},
        {"$set": {"suggestion_report": suggestion, "stage": "Not Shortlisted"}},
    )
    await create_notification(
        student_id,
        "Placement Suggestion Report from Institution",
        f"Your institution has sent an AI skill improvement report for your application to "
        f"{job_title} at {company}. Download it from your notifications.",
        "Placement",
        {
            "application_id": application_id,
            "report_type": "suggestion",
            "missing_skills": suggestion.get("missing_skills", []),
            "overall_score": perf.get("overall_score", 0),
        },
    )
    return {"status": "sent", "report_type": "suggestion"}


@router.get("/recruitment-analytics")
async def recruitment_analytics(user=Depends(require_roles("institution"))):
    db = await get_database()
    institution_name = user.get("institution", "")
    institution_id = user.get("id", "")
    stages = {s: 0 for s in ["Applied", "Screening", "Shortlisted", "Interview", "Selected", "Placed", "Not Shortlisted"]}
    companies = set()
    total = 0

    cursor = db.applications.find({"assessment_completed": True})
    async for doc in cursor:
        profile = doc.get("profile", {})
        if not profile_matches_institution(profile, institution_name, institution_id):
            continue
        total += 1
        stage = doc.get("stage", "Applied")
        if stage in stages:
            stages[stage] += 1
        elif stage == "Rejected":
            stages["Not Shortlisted"] += 1
        else:
            stages["Applied"] += 1
        if doc.get("company_name"):
            companies.add(doc["company_name"])

    shortlisted = stages.get("Shortlisted", 0) + stages.get("Interview", 0) + stages.get("Selected", 0)
    placed = stages.get("Placed", 0)
    interviews = stages.get("Interview", 0)

    return {
        "totalApplications": total,
        "shortlisted": shortlisted,
        "interviews": interviews,
        "selected": stages.get("Selected", 0),
        "placed": placed,
        "notShortlisted": stages.get("Not Shortlisted", 0),
        "stages": stages,
        "companies": list(companies),
        "conversionRates": {
            "appliedToShortlist": f"{round(shortlisted / max(total, 1) * 100)}%",
            "shortlistToInterview": f"{round(interviews / max(shortlisted, 1) * 100)}%",
            "interviewToSelect": f"{round(stages.get('Selected', 0) / max(interviews, 1) * 100)}%",
            "selectToPlace": f"{round(placed / max(stages.get('Selected', 0), 1) * 100)}%",
        },
    }
