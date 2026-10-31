import asyncio
from datetime import datetime, timezone
from typing import Dict, List, Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel
from app.database import get_database
from app.dependencies import get_current_user, require_roles
from app.services.ai_assessment_service import (
    analyze_resume_vs_job,
    generate_ai_performance_narrative,
    generate_ai_learning_summary,
    enhance_resume_analysis_with_llm,
)
from app.services.skill_profile_service import (
    enrich_application_assessment_report,
    sync_profile_from_report,
)
from app.services.skill_journey_service import (
    build_job_assessment,
    next_interview_turn,
    score_job_assessment,
    strip_hidden_assessment,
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
from app.services.candidate_report_pdf import build_candidate_report_pdf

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


class StepAnswers(BaseModel):
    answers: dict = {}


class InterviewAnswer(BaseModel):
    transcript: str = ""
    question: str = ""


class StageUpdate(BaseModel):
    stage: str
    note: str = ""


class ProctorSnapshot(BaseModel):
    src: str
    kind: str = "camera"
    type: str = ""
    at: str = ""


class AssessmentTermination(BaseModel):
    """Sent by the studio when proctoring ends the test early (violation) or the candidate quits."""
    reason: str
    type: str = "violation"
    step: str = ""
    at: str = ""
    violations: List[dict] = []
    snapshots: List[ProctorSnapshot] = []
    answers: dict = {}


MAX_SNAPSHOTS = 4
MAX_SNAPSHOT_CHARS = 400_000  # ~300 KB per image once decoded


def _is_ai_shortlisted(doc: dict) -> bool:
    """Passed the AI assessment (score >= threshold) and not rejected by the company."""
    return bool(doc.get("assessment_completed") and doc.get("eligible") and doc.get("stage") != "Rejected")


def _is_visible_to_company(doc: dict) -> bool:
    """A student has approached the job once they upload a resume (drafts without one stay hidden)."""
    return bool(doc.get("resume_filename") or doc.get("assessment_completed") or doc.get("submitted"))


def _serialize_application(doc: dict, job: dict = None) -> dict:
    perf = doc.get("performance_report") or {}
    profile = doc.get("profile") or {}
    analysis = doc.get("resume_analysis") or {}
    return {
        "id": str(doc["_id"]),
        "opportunity_id": doc.get("opportunity_id", ""),
        "student_id": doc.get("student_id", ""),
        "company_id": doc.get("company_id", ""),
        "student_name": profile.get("name", ""),
        "student_email": profile.get("email", ""),
        "college": profile.get("college", ""),
        "degree": profile.get("degree", ""),
        "status": doc.get("stage", "Applied"),
        "stage": doc.get("stage", "Applied"),
        "eligible": doc.get("eligible", False),
        "submitted": doc.get("submitted", False),
        "performance_report": perf,
        "overall_score": perf.get("overall_score", 0),
        "match_score": analysis.get("match_percentage", 0),
        "skills": profile.get("technical_skills", []),
        "job_title": job.get("title", doc.get("job_title", "")) if job else doc.get("job_title", ""),
        "company": job.get("company_name", doc.get("company_name", "")) if job else doc.get("company_name", ""),
        "applied_date": str(doc.get("applied_at") or doc.get("created_at", ""))[:10],
        "created_at": doc.get("created_at", ""),
        "timeline": doc.get("timeline", []),
        "resume_filename": doc.get("resume_filename", ""),
        "assessment_completed": doc.get("assessment_completed", False),
        "ai_shortlisted": _is_ai_shortlisted(doc),
        "phone": profile.get("phone", ""),
        "cgpa": profile.get("cgpa", ""),
        "section_scores": perf.get("section_scores", {}),
        "recommendation": perf.get("recommendation", ""),
        "missing_skills": analysis.get("missing_skills", []),
        "matched_skills": analysis.get("matched_skills", []),
        "has_resume": bool(doc.get("resume_stored")),
        "opportunity_type": (job or {}).get("opportunity_type", "job"),
        "applied_at": doc.get("applied_at") or doc.get("created_at", ""),
        "terminated": bool(doc.get("termination")),
        "termination": doc.get("termination"),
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


def _job_id_filter(opportunity_id: str) -> dict:
    try:
        return {"_id": ObjectId(opportunity_id)}
    except Exception:
        return {"_id": opportunity_id}


async def _load_app_for_viewer(db, application_id: str, user: dict) -> dict:
    """Fetch an application the current user may see (owner student, company, matched institution, admin)."""
    app = await db.applications.find_one(_app_id_filter(application_id))
    if not app:
        app = await db.applications.find_one({"_id": str(application_id)})
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    role = user.get("role")
    if role == "student" and app.get("student_id") != user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if role in ("company", "industry") and app.get("company_id") != user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if role == "institution" and not profile_matches_institution(
        app.get("profile") or {}, user.get("institution", ""), user.get("id", "")
    ):
        raise HTTPException(status_code=403, detail="Not authorized")
    if role not in ("student", "company", "industry", "institution", "admin"):
        raise HTTPException(status_code=403, detail="Not authorized")
    return app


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
        analysis = await asyncio.to_thread(
            parse_resume, content, file.filename, target_role=app.get("job_title", "Software Engineer")
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    stored = resume_storage.save_resume_file(user["id"], file.filename, content)

    now = datetime.now(timezone.utc).isoformat()
    update: dict = {"$set": {
        "resume_filename": file.filename,
        "resume_stored": stored.get("stored_filename"),
        "resume_analysis_raw": analysis,
        "updated_at": now,
    }}
    first_upload = not app.get("counted_applicant")
    if first_upload:
        # The student has now approached the company: list them as an applicant.
        update["$set"].update({"counted_applicant": True, "applied_at": now})
        if app.get("stage") in (None, "", "Draft"):
            update["$set"]["stage"] = "Applied"
        update["$push"] = {"timeline": {"status": "Applied", "date": now[:10], "note": "Resume submitted"}}
    await db.applications.update_one(_app_id_filter(application_id), update)
    if first_upload:
        await db.jobs.update_one(_job_id_filter(app["opportunity_id"]), {"$inc": {"applicants_count": 1}})
        if app.get("company_id"):
            await create_notification(
                app["company_id"],
                "New Applicant",
                f"{(app.get('profile') or {}).get('name', 'A student')} applied for {app.get('job_title', 'your opening')}.",
                "Recruitment",
                {"application_id": application_id, "student_id": user["id"], "stage": "Applied"},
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

    if app.get("assessment_completed"):
        raise HTTPException(status_code=400, detail="Assessment already completed for this application")

    job = await _get_job(db, app["opportunity_id"])
    raw = app.get("resume_analysis_raw") or {}
    resume_skills = (
        raw.get("skills") or raw.get("technical_skills")
        or app.get("profile", {}).get("technical_skills") or []
    )
    assessment = await build_job_assessment(job, resume_skills)

    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "assessment": assessment,
            "assessment_answers": {"mcq": {}, "coding": {}, "interview": {}},
            "interview_transcript": [],
            "interview_index": 0,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    # Same as the skill studio: answer keys and hidden tests never reach the browser.
    return strip_hidden_assessment(assessment)


async def _load_assessment_app(db, application_id: str, student_id: str) -> dict:
    app = await _find_student_application(db, application_id, student_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    if not app.get("assessment"):
        raise HTTPException(status_code=400, detail="Assessment not generated")
    if app.get("assessment_completed"):
        raise HTTPException(status_code=400, detail="Assessment already completed for this application")
    return app


@router.post("/{application_id}/assessment/submit/mcq")
async def submit_assessment_mcq(application_id: str, body: StepAnswers, user=Depends(require_roles("student"))):
    db = await get_database()
    app = await _load_assessment_app(db, application_id, user["id"])
    answers = app.get("assessment_answers") or {"mcq": {}, "coding": {}, "interview": {}}
    answers["mcq"] = body.answers
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {"assessment_answers": answers, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return {"application_id": application_id, "step": "coding"}


@router.post("/{application_id}/assessment/submit/coding")
async def submit_assessment_coding(application_id: str, body: StepAnswers, user=Depends(require_roles("student"))):
    db = await get_database()
    app = await _load_assessment_app(db, application_id, user["id"])
    answers = app.get("assessment_answers") or {"mcq": {}, "coding": {}, "interview": {}}
    answers["coding"] = body.answers
    app["interview_transcript"] = []
    first = await next_interview_turn(app, answer_text="")
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "assessment_answers": answers,
            "interview_transcript": app.get("interview_transcript", []),
            "interview_index": app.get("interview_index", 0),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    return {"application_id": application_id, "step": "interview", "interview": first}


@router.post("/{application_id}/assessment/interview/respond")
async def assessment_interview_respond(
    application_id: str,
    body: InterviewAnswer,
    user=Depends(require_roles("student")),
):
    if not body.transcript.strip():
        raise HTTPException(status_code=400, detail="Provide an answer (voice or text)")
    db = await get_database()
    app = await _load_assessment_app(db, application_id, user["id"])
    if not app.get("interview_transcript"):
        raise HTTPException(status_code=400, detail="Submit the coding round first")

    turn = await next_interview_turn(app, answer_text=body.transcript)
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "interview_transcript": app.get("interview_transcript", []),
            "interview_index": app.get("interview_index", 0),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    if not turn.get("completed"):
        return {"application_id": application_id, "interview": turn}

    answers = app.get("assessment_answers") or {"mcq": {}, "coding": {}, "interview": {}}
    answers["interview"] = {
        f"iv_{i + 1}": t.get("answer", "") for i, t in enumerate(app.get("interview_transcript", []))
    }
    report = await score_job_assessment(app["assessment"], answers, app.get("interview_transcript"))
    report = await _complete_assessment(db, app, application_id, user, report, answers)
    return {"application_id": application_id, "interview": turn, "report": report}


@router.post("/{application_id}/assessment/terminate")
async def terminate_assessment(
    application_id: str,
    body: AssessmentTermination,
    user=Depends(require_roles("student")),
):
    """Close an assessment that proctoring ended early (or the candidate quit) and build its report.

    Whatever was answered so far is scored, the application is marked not shortlisted, and the
    reason, violation log and snapshot evidence are stored so the student and company both see why.
    """
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    if app.get("assessment_completed"):
        # Idempotent: the studio may retry after a flaky network.
        return app.get("performance_report") or {}
    if not app.get("assessment"):
        raise HTTPException(status_code=400, detail="Assessment not generated")

    snapshots = []
    for snap in body.snapshots[:MAX_SNAPSHOTS]:
        if snap.src.startswith("data:image/") and len(snap.src) <= MAX_SNAPSHOT_CHARS:
            snapshots.append(snap.model_dump())
    now = datetime.now(timezone.utc).isoformat()
    termination = {
        "reason": body.reason.strip()[:300] or "Assessment ended early",
        "type": body.type[:40],
        "step": body.step[:40],
        "at": body.at or now,
        "violations": [
            {"type": str(v.get("type", ""))[:40], "label": str(v.get("label", ""))[:120], "at": str(v.get("at", ""))[:40]}
            for v in body.violations[:20] if isinstance(v, dict)
        ],
        "snapshots": snapshots,
    }

    saved = app.get("assessment_answers") or {"mcq": {}, "coding": {}, "interview": {}}
    answers = {
        "mcq": saved.get("mcq") or (body.answers.get("mcq") or {}),
        "coding": saved.get("coding") or (body.answers.get("coding") or {}),
        "interview": saved.get("interview") or {},
    }
    report = await score_job_assessment(app["assessment"], answers, app.get("interview_transcript"))
    job = await _get_job(db, app["opportunity_id"])
    report = enrich_application_assessment_report(report, app, job)

    quit_by_choice = body.type == "quit"
    rule_tip = (
        "Finish the assessment in one sitting: stay in the full-screen test window, keep camera, "
        "microphone and screen sharing on, and keep phones out of view."
    )
    report["improvements"] = [rule_tip] + list(report.get("improvements") or [])
    report.update({
        "eligible": False,
        "terminated": True,
        "termination": termination,
        "recommendation": (
            f"Assessment ended early ({termination['reason']}). The candidate was not shortlisted; "
            "answers given before that point were scored."
        ),
        "performance_summary": (
            f"{'Quit' if quit_by_choice else 'Terminated by AI proctoring'} during the "
            f"{termination['step'] or 'assessment'} round. Partial score {report.get('overall_score', 0)}% "
            f"from the sections answered."
        ),
    })
    report["ai_learning_summary"] = report["narrative"] = (
        f"{termination['reason']} {rule_tip} Review the areas to improve below, then apply again when ready."
    )

    suggestion = await build_suggestion_report(app, report, job)
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "assessment_answers": answers,
            "performance_report": report,
            "eligible": False,
            "assessment_completed": True,
            "stage": "Not Shortlisted",
            "termination": termination,
            "suggestion_report": suggestion,
            "updated_at": now,
        }, "$push": {"timeline": {
            "status": "Assessment ended early", "date": now[:10], "note": termination["reason"],
        }}},
    )

    job_title = app.get("job_title", "Role")
    student_name = (app.get("profile") or {}).get("name", "Student")
    await create_notification(
        user["id"],
        "Assessment ended early",
        f"Your assessment for {job_title} ended early: {termination['reason']} Your report is ready.",
        "Placement",
        {"application_id": application_id, "report_type": "termination"},
    )
    if app.get("company_id"):
        await create_notification(
            app["company_id"],
            "Assessment ended early",
            f"{student_name}'s assessment for {job_title} ended early: {termination['reason']}",
            "Recruitment",
            {"application_id": application_id, "student_id": user["id"], "stage": "Not Shortlisted"},
        )
    try:
        await sync_profile_from_report(user["id"], report, application_id)
    except Exception:  # noqa: BLE001 - profile sync must not block the report
        pass
    return report


@router.post("/{application_id}/assessment/submit")
async def submit_assessment(
    application_id: str,
    answers: AssessmentAnswers,
    user=Depends(require_roles("student")),
):
    """One-shot submission (all sections at once); the studio flow uses the step endpoints above."""
    db = await get_database()
    app = await _load_assessment_app(db, application_id, user["id"])
    payload = answers.model_dump()
    report = await score_job_assessment(app["assessment"], payload)
    return await _complete_assessment(db, app, application_id, user, report, payload)


async def _complete_assessment(db, app: dict, application_id: str, user: dict, report: dict, answers: dict) -> dict:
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
        "assessment_answers": answers,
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
    app = await _load_app_for_viewer(db, application_id, user)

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
    if app.get("submitted"):
        return {"status": "submitted", "application_id": application_id, "stage": app.get("stage", "Shortlisted")}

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
    if not app.get("counted_applicant"):
        await db.jobs.update_one(_job_id_filter(app["opportunity_id"]), {"$inc": {"applicants_count": 1}})
        await db.applications.update_one(_app_id_filter(application_id), {"$set": {"counted_applicant": True}})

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

    docx_bytes = await asyncio.to_thread(generate_report_docx, report)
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
async def company_applications(
    opportunity_id: Optional[str] = None,
    user=Depends(require_roles("company", "industry")),
):
    """Everyone who approached the company's postings, plus the AI-shortlisted subset."""
    db = await get_database()
    query = {"company_id": user["id"]}
    if opportunity_id:
        query["opportunity_id"] = opportunity_id
    cursor = db.applications.find(query).sort("created_at", -1)
    items = []
    jobs_cache: dict = {}
    async for doc in cursor:
        if not _is_visible_to_company(doc):
            continue
        oid = doc.get("opportunity_id", "")
        if oid not in jobs_cache:
            jobs_cache[oid] = await _get_job(db, oid)
        items.append(_serialize_application(doc, jobs_cache[oid]))
    shortlisted = sorted((a for a in items if a["ai_shortlisted"]), key=lambda a: a.get("overall_score", 0), reverse=True)
    return {
        "applications": items,
        "candidates": items,
        "shortlisted": shortlisted,
        "total": len(items),
        "shortlisted_total": len(shortlisted),
    }


@router.get("/{application_id}/report/pdf")
async def download_candidate_report_pdf(application_id: str, user=Depends(get_current_user)):
    """Full candidate report (profile, resume match, AI assessment, interview) as a PDF."""
    db = await get_database()
    app = await _load_app_for_viewer(db, application_id, user)
    job = await _get_job(db, app.get("opportunity_id", ""))
    pdf = await asyncio.to_thread(build_candidate_report_pdf, app, job)
    raw_name = (app.get("profile") or {}).get("name", "candidate")
    name = "".join(c if c.isalnum() else "_" for c in raw_name)[:40] or "candidate"
    filename = f"HireMe_Report_{name}_{str(application_id)[-6:]}.pdf"
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{application_id}/resume")
async def download_application_resume(application_id: str, user=Depends(get_current_user)):
    """The resume file the student uploaded for this application."""
    db = await get_database()
    app = await _load_app_for_viewer(db, application_id, user)
    stored = app.get("resume_stored")
    path = resume_storage.get_resume_file_path(stored) if stored else None
    if not path:
        raise HTTPException(status_code=404, detail="Resume file not available")
    return FileResponse(path, filename=app.get("resume_filename") or path.name)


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
    app = await db.applications.find_one({**_app_id_filter(application_id), "company_id": user["id"]})
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    timeline_entry = {"status": data.stage, "date": now[:10], "note": data.note or f"Status updated to {data.stage}"}
    await db.applications.update_one(
        _app_id_filter(application_id),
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
