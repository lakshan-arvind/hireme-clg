import asyncio
import os
import tempfile
from datetime import datetime, timezone
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel
from app.agents.report_agent import build_insights, fallback_summary, write_summary
from app.services.proctoring_policy import POLICY, integrity
from app.services.llm_usage import usage_report
from app.routers.usage_tracking import track_usage

track_job_usage = track_usage("applications", "application_id")
from app.database import get_database
from app.dependencies import get_current_user, require_roles
from app.services.skill_profile_service import (
    enrich_application_assessment_report,
    sync_profile_from_report,
)
from app.agents import InvalidDocumentError, coaching_agent, jd_agent, job_match_agent, resume_agent
from app.services import job_pipeline
from app.services.course_recommendation_service import recommend_courses_for_skill
from app.services.resume_parser import build_analysis
from app.services.skill_journey_service import (
    build_job_assessment,
    next_job_interview_turn,
    score_job_assessment,
    strip_hidden_assessment,
)
from app.services.notification_service import create_notification
from app.services.placement_suggestion_service import (
    build_suggestion_report,
    build_congratulations_report,
    generate_report_docx,
)
from app.config import settings
from app.services import resume_storage
from app.services.candidate_report_pdf import build_candidate_report_pdf

router = APIRouter()

STAGES = job_pipeline.STAGES


class ApplicationStart(BaseModel):
    opportunity_id: str
    name: str
    email: str
    phone: str = ""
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
    # Signed speech measures from /interview/audio, and eye-contact counts (as in the Skill Analyser).
    speech: Optional[dict] = None
    speech_sig: str = ""
    gaze: Optional[dict] = None


class MissingSkillAnswers(BaseModel):
    """J2: for each requirement missing from the resume, "forgot" (I know it) or "dont_know"."""
    answers: Dict[str, str] = {}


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
    return bool(doc.get("assessment_completed") and doc.get("eligible")
                and job_pipeline.normalize(doc) not in ("Rejected", "Failed"))


def _is_visible_to_company(doc: dict) -> bool:
    """Everyone who started an application is visible to the company (the Visited column)."""
    return bool(doc.get("profile"))


def _activity(doc: dict) -> list[dict]:
    """J5: everything the candidate did during the application, in time order, for the company."""
    items = [{"at": t.get("date", ""), "kind": "stage", "label": t.get("status", ""), "note": t.get("note", "")}
             for t in doc.get("timeline") or []]
    proctoring = doc.get("proctoring") or {}
    if (proctoring.get("consent") or {}).get("at"):
        items.append({"at": proctoring["consent"]["at"], "kind": "consent", "label": "Agreed to monitoring",
                      "note": f"Consent version {proctoring['consent'].get('version', '')}"})
    snaps = {(sn.get("type"), sn.get("at")): sn.get("src") for sn in proctoring.get("snapshots") or []}
    for e in proctoring.get("events") or []:
        items.append({"at": e.get("at", ""), "kind": "proctoring", "label": e.get("label") or e.get("type", ""),
                      "type": e.get("type", ""), "action": e.get("action", ""),
                      "snapshot": snaps.get((e.get("type"), e.get("at")), "")})
    t = doc.get("termination")
    if t:
        items.append({"at": t.get("at", ""), "kind": "termination", "label": "Assessment ended early",
                      "note": t.get("reason", ""), "snapshots": [sn.get("src") for sn in t.get("snapshots") or []]})
    return sorted(items, key=lambda i: str(i.get("at") or ""))


def _evidence(doc: dict) -> list[dict]:
    """Every photo taken when a rule was broken, labelled with the rule and the time (for the company)."""
    out, seen = [], set()
    t = doc.get("termination") or {}
    shots = [(sn, "Ended the test") for sn in t.get("snapshots") or []]
    shots += [(sn, "Warning") for sn in (doc.get("proctoring") or {}).get("snapshots") or []]
    for sn, outcome in shots:
        if not isinstance(sn, dict):
            sn = {"src": sn}
        src = sn.get("src") or ""
        if not src.startswith("data:image/") or src in seen:
            continue
        seen.add(src)
        kind = sn.get("type") or ""
        label = POLICY[kind][0] if kind in POLICY else (t.get("reason") if outcome == "Ended the test" else kind) or "Rule broken"
        out.append({"src": src, "label": label, "at": sn.get("at", ""), "camera": sn.get("kind", "camera"),
                    "outcome": outcome})
    return sorted(out, key=lambda e: str(e.get("at") or ""))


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
        "status": job_pipeline.normalize(doc),
        "stage": job_pipeline.normalize(doc),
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
        # J2-J5: the resume vs job match, the candidate's answers on missing skills, and full transparency.
        "resume_match": {k: analysis.get(k) for k in ("score", "verdict", "low_match", "groups", "missing", "experience",
                                                      "education", "depth", "must_units", "must_matched")
                         if k in analysis},
        "missing_answers": doc.get("missing_answers") or {},
        "declared_skills": doc.get("declared_skills") or [],
        "claims": perf.get("claims") or [],
        "decision": doc.get("decision") or {},
        "not_shortlisted_reason": (doc.get("decision") or {}).get("reason", "") if job_pipeline.normalize(doc) == "Failed" else "",
        "integrity": perf.get("integrity") or {},
        "coaching": perf.get("coaching") or {},
        "interview_coverage": perf.get("interview_coverage") or [],
        "activity": _activity(doc),
        "evidence": _evidence(doc),
        "assessment_started": bool(doc.get("assessment")),
    }


async def _get_job(db, opportunity_id: str):
    if not opportunity_id:
        return None
    return await db.jobs.find_one({"_id": str(opportunity_id)})


async def _find_student_application(db, application_id: str, student_id: str):
    return await db.applications.find_one({"_id": str(application_id), "student_id": student_id})


def _job_id_filter(opportunity_id: str) -> dict:
    return {"_id": str(opportunity_id)}


def _app_id_filter(application_id: str) -> dict:
    return {"_id": str(application_id)}


async def _load_app_for_viewer(db, application_id: str, user: dict) -> dict:
    """Fetch an application the current user may see: the applicant or the employer that owns the job."""
    app = await db.applications.find_one(_app_id_filter(application_id))
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    role = user.get("role")
    if role == "student" and app.get("student_id") == user["id"]:
        return app
    if role == "company" and app.get("company_id") == user["id"]:
        return app
    raise HTTPException(status_code=403, detail="Not authorized")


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
    if not profile_data.get("college"):
        profile_data["college"] = user.get("college", "")
    # One open application per student and job: starting again continues it (one card on the company's board).
    open_app = await db.applications.find_one({
        "student_id": user["id"], "opportunity_id": data.opportunity_id, "assessment_completed": False,
    })
    if open_app:
        await db.applications.update_one(_app_id_filter(str(open_app["_id"])), {"$set": {
            "profile": profile_data, "updated_at": datetime.now(timezone.utc).isoformat()}})
        return {"application_id": str(open_app["_id"]), "status": "draft", "resumed": True}

    doc = {
        "student_id": user["id"],
        "opportunity_id": data.opportunity_id,
        "company_id": job.get("company_id", ""),
        "company_name": job.get("company_name", ""),
        "job_title": job.get("title", ""),
        "profile": profile_data,
        "stage": "Visited",
        "submitted": False,
        "eligible": False,
        "assessment_completed": False,
        "timeline": [{"status": "Visited", "date": datetime.now(timezone.utc).isoformat()[:10],
                      "note": "Started the application"}],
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
        # Resume Agent: verify and extract (no LLM), then the older ATS analysis from the same text.
        result = await asyncio.to_thread(resume_agent.run, content, file.filename)
        analysis = build_analysis(result.text, result.validation, app.get("job_title", "Software Engineer"))
    except InvalidDocumentError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    stored = await resume_storage.save_resume_file(user["id"], file.filename, content)
    await resume_storage.save_analysis(user["id"], analysis, stored["id"])

    now = datetime.now(timezone.utc).isoformat()
    update: dict = {"$set": {
        "resume_filename": file.filename,
        "resume_stored": stored.get("stored_filename"),
        "resume_analysis_raw": analysis,
        "resume_profile": result.profile,
        "resume_text": result.text[:20000],
        "updated_at": now,
    }}
    first_upload = not app.get("counted_applicant")
    if first_upload:
        # The student has now approached the company: list them as an applicant.
        update["$set"].update({"counted_applicant": True, "applied_at": now})
        if app.get("stage") in (None, "", "Draft"):
            update["$set"]["stage"] = "Visited"
        if not app.get("timeline"):
            update["$push"] = {"timeline": {"status": "Visited", "date": now[:10], "note": "Resume submitted"}}
    await db.applications.update_one(_app_id_filter(application_id), update)
    if first_upload:
        await db.jobs.update_one(_job_id_filter(app["opportunity_id"]), {"$inc": {"applicants_count": 1}})
        if app.get("company_id"):
            await create_notification(
                app["company_id"],
                "New Applicant",
                f"{(app.get('profile') or {}).get('name', 'An employee')} applied for {app.get('job_title', 'your opening')}.",
                "Recruitment",
                {"application_id": application_id, "student_id": user["id"], "stage": "Visited"},
            )
    return {"status": "uploaded", "filename": file.filename, "analysis": analysis}


async def _match_for(db, app: dict, job: dict) -> dict:
    """J2: the resume vs job match (job description JSON, resume evidence levels, declared skills)."""
    jd = await jd_agent.ensure_jd(db, job)
    groups = jd_agent.requirement_groups(jd, job.get("required_skills"))
    profile = app.get("resume_profile")
    if not profile:  # an application from before J2: rebuild the profile from the stored text
        text = (app.get("resume_analysis_raw") or {}).get("parsed_text_preview", "")
        profile = resume_agent.extract(text) if text else {}
    return job_match_agent.match(jd, groups, profile, app.get("resume_text", ""), app.get("declared_skills"))


def _guidance(match: dict, answers: dict) -> dict:
    """For a low match: what each missing requirement needs, by the candidate's answer."""
    forgot, learn = [], []
    for req in match.get("missing") or []:
        answer = answers.get(req)
        if answer == "forgot":
            forgot.append(req)
        elif answer == "dont_know":
            skill = req.split(" / ")[0]
            learn.append({"requirement": req, "skill": skill, "courses": recommend_courses_for_skill(skill, limit=2),
                          "practice": {"page": "skill-assessment", "skill": skill}})
    return {
        "forgot": forgot,
        "reminder": ("Add these to your resume so recruiters and the AI see them next time: " + ", ".join(forgot) + ". "
                     "They will still be tested in this assessment.") if forgot else "",
        "learn": learn,
    }


@router.post("/{application_id}/analyze", dependencies=[Depends(track_job_usage, scope="function")])
async def analyze_application(application_id: str, user=Depends(require_roles("student"))):
    """J2: how well the resume fits the job, requirement by requirement, with evidence levels."""
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    job = await _get_job(db, app["opportunity_id"])
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    analysis = await _match_for(db, app, job)
    analysis["guidance"] = _guidance(analysis, app.get("missing_answers") or {})
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {"resume_analysis": analysis, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return analysis


@router.post("/{application_id}/missing-skills")
async def answer_missing_skills(application_id: str, body: MissingSkillAnswers, user=Depends(require_roles("student"))):
    """J2: the candidate says, for each requirement missing from the resume, whether they forgot it or don't know it.

    Forgotten skills are added to this application as declared (and tested like any other); the
    candidate is reminded to update the resume. Unknown skills get courses and a Skill Analyser practice.
    The company sees every answer next to the candidate's results.
    """
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    job = await _get_job(db, app["opportunity_id"])
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    current = app.get("resume_analysis") or await _match_for(db, app, job)
    valid = set(current.get("missing") or [])
    answers = {k: v for k, v in body.answers.items() if k in valid and v in ("forgot", "dont_know")}
    declared = sorted({s for req, a in answers.items() if a == "forgot" for s in req.split(" / ")[:1]})
    app["declared_skills"] = declared
    app["missing_answers"] = answers
    analysis = await _match_for(db, app, job)
    analysis["missing_before_answers"] = current.get("missing") or []
    analysis["guidance"] = _guidance({"missing": current.get("missing") or []}, answers)
    now = datetime.now(timezone.utc).isoformat()
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {"resume_analysis": analysis, "missing_answers": answers, "declared_skills": declared,
                  "updated_at": now}},
    )
    return analysis


@router.post("/{application_id}/assessment/generate", dependencies=[Depends(track_job_usage, scope="function")])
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
    match = app.get("resume_analysis") if (app.get("resume_analysis") or {}).get("groups") else None
    if match is None and job and (app.get("resume_profile") or app.get("resume_text")):
        match = await _match_for(db, app, job)
    assessment = await build_job_assessment(job, resume_skills, match, app.get("resume_profile"))

    now = datetime.now(timezone.utc).isoformat()
    update = {"$set": {
        "assessment": assessment,
        "assessment_answers": {"mcq": {}, "coding": {}, "interview": {}},
        "interview_transcript": [],
        "interview_state": None,
        "interview_index": 0,
        "updated_at": now,
    }}
    if match is not None and not (app.get("resume_analysis") or {}).get("groups"):
        update["$set"]["resume_analysis"] = match
    if job_pipeline.normalize(app) == "Visited":
        update["$set"]["stage"] = "Attended"
        update["$push"] = {"timeline": {"status": "Attended", "date": now[:10], "note": "Started the assessment"}}
    await db.applications.update_one(_app_id_filter(application_id), update)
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


@router.post("/{application_id}/assessment/submit/coding", dependencies=[Depends(track_job_usage, scope="function")])
async def submit_assessment_coding(application_id: str, body: StepAnswers, user=Depends(require_roles("student"))):
    db = await get_database()
    app = await _load_assessment_app(db, application_id, user["id"])
    answers = app.get("assessment_answers") or {"mcq": {}, "coding": {}, "interview": {}}
    answers["coding"] = body.answers
    app["interview_transcript"] = []
    app["interview_state"] = None
    job = await _get_job(db, app["opportunity_id"])
    first = await next_job_interview_turn(app, job, answer_text="")
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "assessment_answers": answers,
            "interview_transcript": app.get("interview_transcript", []),
            "interview_state": app.get("interview_state"),
            "interview_index": app.get("interview_index", 0),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    return {"application_id": application_id, "step": "interview", "interview": first}


_AUDIO_SUFFIX = {"audio/webm": ".webm", "audio/ogg": ".ogg", "audio/mp4": ".m4a", "audio/mpeg": ".mp3", "audio/wav": ".wav"}


@router.post("/{application_id}/assessment/interview/audio")
async def assessment_interview_audio(application_id: str, audio: UploadFile = File(...), wait_ms: int = Form(0),
                                     user=Depends(require_roles("student"))):
    """J4: transcribe one spoken answer (Whisper), measure it, delete the audio. Nothing is saved here."""
    from app.services import transcription

    db = await get_database()
    app = await _load_assessment_app(db, application_id, user["id"])
    if not app.get("interview_transcript"):
        raise HTTPException(status_code=409, detail="The interview is not running")
    limit = settings.MAX_ANSWER_AUDIO_MB * 1024 * 1024
    data = await audio.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(status_code=413, detail="The recording is too long")
    if not data:
        raise HTTPException(status_code=400, detail="Empty recording")
    fd, path = tempfile.mkstemp(suffix=_AUDIO_SUFFIX.get((audio.content_type or "").split(";")[0].strip(), ".webm"),
                                prefix="answer-")
    try:
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        del data
        result = await asyncio.to_thread(transcription.transcribe, path)
    except transcription.TranscriptionUnavailable as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001 - an unreadable recording must not break the interview
        raise HTTPException(status_code=422, detail="The recording could not be read") from exc
    finally:
        try:
            os.remove(path)
        except OSError:
            pass
    metrics = coaching_agent.speech_metrics(result["words"], result["duration"], max(0, int(wait_ms or 0)))
    return {"speech": metrics, "sig": coaching_agent.sign(settings.SECRET_KEY, application_id, metrics)}


@router.post("/{application_id}/assessment/interview/respond", dependencies=[Depends(track_job_usage, scope="function")])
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

    answer = body.transcript
    transcript = app["interview_transcript"]
    # Signed speech measures are kept; Whisper's text replaces the rough live transcript when it was spoken.
    if coaching_agent.verify(settings.SECRET_KEY, application_id, body.speech, body.speech_sig):
        transcript[-1]["speech"] = body.speech
        heard = (body.speech.get("text") or "").strip()
        if heard and len(heard.split()) >= 0.7 * len(answer.split()):
            answer = heard
    else:
        transcript[-1].pop("speech", None)
        fallback = coaching_agent.browser_metrics(body.speech)
        if fallback:
            transcript[-1]["speech"] = fallback
    gaze = coaching_agent.clean_gaze(body.gaze)
    if gaze:
        if gaze.get("answer"):
            transcript[-1]["gaze"] = gaze["answer"]
        app["coaching_gaze"] = {k: v for k, v in gaze.items() if k != "answer"}
    job = await _get_job(db, app["opportunity_id"])
    turn = await next_job_interview_turn(app, job, answer_text=answer)
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "interview_transcript": app.get("interview_transcript", []),
            "interview_state": app.get("interview_state"),
            "interview_index": app.get("interview_index", 0),
            "coaching_gaze": app.get("coaching_gaze"),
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
    report["integrity"] = integrity(app.get("proctoring"), termination)
    _add_job_sections(report, app)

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
            "stage": "Failed",
            "decision": {"stage": "Failed", "reasons": [termination["reason"]], "at": now,
                         "reason": job_pipeline.not_shortlisted_reason(report, app.get("resume_analysis"),
                                                                       settings.ELIGIBILITY_THRESHOLD)},
            "termination": termination,
            "suggestion_report": suggestion,
            "updated_at": now,
        }, "$push": {"timeline": {
            "status": "Failed", "date": now[:10], "note": f"Assessment ended early: {termination['reason']}",
        }}},
    )

    job_title = app.get("job_title", "Role")
    student_name = (app.get("profile") or {}).get("name", "Employee")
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
            {"application_id": application_id, "student_id": user["id"], "stage": "Failed"},
        )
        await _notify_job_insights(db, app.get("opportunity_id"), app.get("company_id"))
    try:
        await sync_profile_from_report(user["id"], report, application_id)
    except Exception:  # noqa: BLE001 - profile sync must not block the report
        pass
    return report


@router.post("/{application_id}/assessment/submit", dependencies=[Depends(track_job_usage, scope="function")])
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
    report["integrity"] = integrity(app.get("proctoring"))
    # Report Agent: one short LLM call for the summary (was two long ones), the rest from the results.
    insights = build_insights(report["section_scores"], report.get("details") or {}, report["overall_score"])
    report["strengths"] = list(dict.fromkeys(insights["strengths"] + report.get("strengths", [])))[:6]
    report["improvements"] = list(dict.fromkeys(insights["improvements"] + report.get("improvements", [])))[:8]
    report["structured_insights"] = insights["structured_insights"]
    report["skill_results"] = insights["skill_results"]
    eligible_now = 1 if report["eligible"] else 0
    summary = await write_summary(overall=report["overall_score"], section_scores=report["section_scores"],
                                  insights=insights, eligible_count=eligible_now, stretch_count=1 - eligible_now)
    report["narrative_source"] = "ai" if summary else "rules"
    summary = summary or fallback_summary(report["overall_score"], insights, eligible_now, 1 - eligible_now)
    plan = "\n".join(f"- {a}" for a in insights["structured_insights"]["top_3_actions"])
    report["ai_narrative"] = summary
    report["ai_learning_summary"] = f"{summary}\n\nWhat to do next:\n{plan}"
    report["narrative"] = report["ai_learning_summary"]
    report["ai_usage"] = usage_report(app.get("llm_usage"), (app.get("assessment") or {}).get("quiz_stats"))
    _add_job_sections(report, app)
    if app.get("interview_state") or any(t.get("speech") for t in app.get("interview_transcript") or []):
        from app.agents import coaching_agent as coach
        coaching = coach.build(app.get("interview_transcript") or [], app.get("coaching_gaze"))
        if coaching:
            coaching["grammar"] = await coach.grammar([a["answer"] for a in coaching["per_answer"]])
            report["coaching"] = coaching  # for the company: information only, not part of the score
    now = datetime.now(timezone.utc).isoformat()
    threshold = settings.ELIGIBILITY_THRESHOLD
    stage, reasons = job_pipeline.decide(report, app.get("resume_analysis"), threshold)
    reason = (job_pipeline.not_shortlisted_reason(report, app.get("resume_analysis"), threshold)
              if stage == "Failed" else "; ".join(reasons))
    report["decision"] = {"stage": stage, "reasons": reasons, "reason": reason}
    update_fields = {
        "assessment_answers": answers,
        "performance_report": report,
        "eligible": report["eligible"],
        "assessment_completed": True,
        "stage": stage,
        "decision": {"stage": stage, "reasons": reasons, "reason": reason, "at": now},
        "updated_at": now,
    }
    timeline_entry = {"status": stage, "date": now[:10], "note": f"Assessment {report['overall_score']}%: {reason}"[:300]}

    if not report["eligible"]:
        job = await _get_job(db, app["opportunity_id"])
        suggestion = await build_suggestion_report(app, report, job)
        update_fields["suggestion_report"] = suggestion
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
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": update_fields, "$push": {"timeline": timeline_entry}},
    )
    if app.get("company_id"):
        name = profile.get("name", "A candidate")
        await create_notification(
            app["company_id"],
            f"Assessment completed: {stage}",
            f"{name} attended {app.get('job_title', 'your posting')}: {report['overall_score']}%, moved to {stage}. "
            + (reason if stage != "Shortlisted" else "No flags."),
            "Recruitment",
            {"application_id": application_id, "student_id": user["id"], "stage": stage,
             "score": report["overall_score"]},
        )
        await _notify_job_insights(db, app.get("opportunity_id"), app.get("company_id"))
    await sync_profile_from_report(user["id"], report, application_id)
    return report


def _add_job_sections(report: dict, app: dict) -> None:
    """J5: resume match, claims checked against the test, interview coverage, and missing-skill answers."""
    match = app.get("resume_analysis") or {}
    if match.get("groups"):
        report["resume_match"] = {k: match.get(k) for k in ("score", "verdict", "low_match", "groups", "missing",
                                                            "experience", "education", "depth")}
        report["claims"] = job_pipeline.claims(report, match)
        for c in report["claims"]:
            c["verdict_text"] = job_pipeline.VERDICT_TEXT.get(c["verdict"], "")
    if app.get("missing_answers"):
        report["missing_answers"] = app["missing_answers"]
    state = app.get("interview_state") or {}
    if state.get("requirements"):
        from app.agents import coverage
        report["interview_coverage"] = coverage.summary(state["requirements"])
    plan = (app.get("assessment") or {}).get("plan")
    if plan:
        report["question_plan"] = plan.get("split")


async def _notify_job_insights(db, opportunity_id: Optional[str], company_id: Optional[str]) -> None:
    """J5: an AI suggestion for the company each time a candidate finishes (numbers computed, nothing invented)."""
    if not opportunity_id or not company_id:
        return
    job = await _get_job(db, opportunity_id)
    if not job:
        return
    apps = [a async for a in db.applications.find({"opportunity_id": opportunity_id}) if _is_visible_to_company(a)]
    info = job_pipeline.job_insights(job, apps, settings.ELIGIBILITY_THRESHOLD)
    if info["suggestions"]:
        await create_notification(company_id, f"AI suggestion: {job.get('title', 'your posting')}",
                                  f"{info['headline']}. " + " ".join(info["suggestions"][:2]), "Recruitment",
                                  {"opportunity_id": opportunity_id, "kind": "insights"})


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


@router.post("/{application_id}/finalize", dependencies=[Depends(track_job_usage, scope="function")])
async def finalize_application(application_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    app = await _find_student_application(db, application_id, user["id"])
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    if not app.get("assessment_completed"):
        raise HTTPException(status_code=400, detail="Complete assessment first")
    if not app.get("eligible"):
        raise HTTPException(status_code=400, detail="Performance does not meet eligibility threshold (65%)")
    stage = job_pipeline.normalize(app)
    if stage not in ("Screening", "Shortlisted"):
        stage = "Shortlisted"
    if app.get("submitted"):
        return {"status": "submitted", "application_id": application_id, "stage": stage}

    now = datetime.now(timezone.utc).isoformat()
    timeline_entry = {"status": stage, "date": now[:10], "note": "Application submitted to the company"}
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {
            "submitted": True,
            "stage": stage,
            "updated_at": now,
        }, "$push": {"timeline": timeline_entry}},
    )
    if not app.get("counted_applicant"):
        await db.jobs.update_one(_job_id_filter(app["opportunity_id"]), {"$inc": {"applicants_count": 1}})
        await db.applications.update_one(_app_id_filter(application_id), {"$set": {"counted_applicant": True}})

    profile = app.get("profile", {})
    perf = app.get("performance_report", {})
    student_name = profile.get("name", "Employee")
    job_title = app.get("job_title", "Role")
    score = perf.get("overall_score", 0)

    congrats_report = build_congratulations_report(app, perf)
    await db.applications.update_one(
        _app_id_filter(application_id),
        {"$set": {"congratulations_report": congrats_report}},
    )

    await create_notification(
        app["company_id"],
        "Application submitted",
        f"{student_name} submitted the application for {job_title} ({score}%, {stage}).",
        "Recruitment",
        {"application_id": application_id, "student_id": user["id"], "score": score, "stage": stage},
    )

    await create_notification(
        user["id"],
        "Congratulations — You Are Shortlisted!" if stage == "Shortlisted" else "Application submitted",
        (f"Great news! You have been shortlisted for {job_title} at {app.get('company_name')} "
         f"with {score}% AI assessment score.") if stage == "Shortlisted" else
        (f"You passed the assessment for {job_title} ({score}%). {app.get('company_name', 'The company')} "
         "will review your application before shortlisting."),
        "Placement",
        {
            "application_id": application_id,
            "report_type": "congratulations",
            "stage": stage,
            "overall_score": score,
        },
    )
    return {"status": "submitted", "application_id": application_id, "stage": stage}


@router.get("/{application_id}/suggestion-report")
async def download_suggestion_report(application_id: str, user=Depends(get_current_user)):
    db = await get_database()
    app = await _load_app_for_viewer(db, application_id, user)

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
    user=Depends(require_roles("company")),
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


@router.get("/company/insights")
async def company_insights(user=Depends(require_roles("company"))):
    """J5: per posting, applicants by stage, strong matches and AI suggestions."""
    db = await get_database()
    by_job: dict = {}
    async for a in db.applications.find({"company_id": user["id"]}):
        if _is_visible_to_company(a):
            by_job.setdefault(str(a.get("opportunity_id", "")), []).append(a)
    out = []
    async for job in db.jobs.find({"company_id": user["id"]}):
        if job.get("deleted") or job.get("status") == "Deleted":
            continue
        out.append(job_pipeline.job_insights(job, by_job.get(str(job["_id"]), []), settings.ELIGIBILITY_THRESHOLD))
    totals = {s: sum(i["counts"][s] for i in out) for s in job_pipeline.STAGES}
    return {"jobs": out, "totals": totals, "stages": job_pipeline.STAGES, "stage_help": job_pipeline.STAGE_HELP}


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
    content = await resume_storage.read_resume_bytes(stored) if stored else None
    if content is None:
        raise HTTPException(status_code=404, detail="Resume file not available")
    filename = app.get("resume_filename") or "resume"
    return Response(
        content=content,
        media_type=resume_storage.guess_content_type(filename),
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.patch("/{application_id}/stage")
async def update_stage(
    application_id: str,
    data: StageUpdate,
    user=Depends(require_roles("company")),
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
