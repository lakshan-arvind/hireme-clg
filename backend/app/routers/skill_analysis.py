import asyncio
import os
import tempfile
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field

from app.database import get_database
from app.routers.usage_tracking import track_usage
from app.dependencies import require_roles
from app.services import resume_storage
from app.agents import InvalidDocumentError, resume_agent
from app.agents.resume_context import select_focus_skills
from app.services.resume_parser import build_analysis
from app.config import settings
from app.services.skill_journey_service import (
    INTEREST_PRESETS,
    build_personalized_assessment,
    finalize_session,
    new_session_doc,
    next_practice_turn,
    strip_hidden_assessment,
)

router = APIRouter()


class InterestsUpdate(BaseModel):
    interests: List[str] = Field(default_factory=list)
    target_roles: List[str] = Field(default_factory=list)


class McqAnswers(BaseModel):
    answers: dict


class CodingAnswers(BaseModel):
    answers: dict


class InterviewAnswer(BaseModel):
    transcript: str = ""
    question: str = ""
    # P2: the measures /interview/audio returned for this answer, with their signature, and eye contact.
    speech: Optional[dict] = None
    speech_sig: str = ""
    gaze: Optional[dict] = None


async def _find_session(db, session_id: str, student_id: str):
    return await db.skill_analysis_sessions.find_one({"_id": session_id, "student_id": student_id})


async def _save_session(db, session_id: str, student_id: str, updates: dict):
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.skill_analysis_sessions.update_one(
        {"_id": session_id, "student_id": student_id},
        {"$set": updates},
    )
    return await _find_session(db, session_id, student_id)


# Counts each request's LLM calls and tokens onto the session's running total.
track_llm_usage = track_usage("skill_analysis_sessions", "session_id")


@router.get("/interest-presets")
async def list_interest_presets(user=Depends(require_roles("student"))):
    return {"presets": INTEREST_PRESETS}


@router.post("/sessions")
async def start_skill_analysis(user=Depends(require_roles("student"))):
    db = await get_database()
    doc = new_session_doc(user["id"], user.get("name", "Employee"))
    result = await db.skill_analysis_sessions.insert_one(doc)
    session_id = str(result.inserted_id)
    return {"session_id": session_id, "step": "interests", "status": "started"}


@router.get("/sessions/{session_id}")
async def get_session(session_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    assessment_public = strip_hidden_assessment(doc.get("assessment") or {}) if doc.get("assessment") else None
    return {
        "session_id": str(doc["_id"]),
        "step": doc.get("step", "interests"),
        "status": doc.get("status", "started"),
        "interests": doc.get("interests", []),
        "target_roles": doc.get("target_roles", []),
        "resume_skills": doc.get("resume_skills", []),
        "has_resume": bool(doc.get("resume_analysis")),
        "resume_profile": doc.get("resume_profile"),
        "focus_skills": doc.get("focus_skills"),
        "assessment": assessment_public,
        "report": doc.get("report"),
        "interview_turn": doc.get("interview_index", 0),
        "llm_usage": doc.get("llm_usage"),
    }


@router.patch("/sessions/{session_id}/interests")
async def update_interests(session_id: str, body: InterestsUpdate, user=Depends(require_roles("student"))):
    if not body.interests:
        raise HTTPException(status_code=400, detail="Select at least one interest area")
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    updated = await _save_session(
        db,
        session_id,
        user["id"],
        {
            "interests": body.interests,
            "target_roles": body.target_roles,
            "step": "resume",
        },
    )
    return {"session_id": session_id, "step": updated.get("step"), "interests": updated.get("interests")}


@router.post("/sessions/{session_id}/resume")
async def upload_session_resume(
    session_id: str,
    file: UploadFile = File(...),
    user=Depends(require_roles("student")),
):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")

    filename = file.filename or ""
    result = await _run_resume_agent(content, filename)
    analysis = build_analysis(result.text, result.validation, target_role=_target_role(doc))
    record = await resume_storage.save_resume_file(user["id"], filename, content)
    await resume_storage.save_analysis(user["id"], analysis, record["id"])
    return await _store_resume_result(db, doc, user["id"], analysis, result.profile, record.get("stored_filename"))


def _target_role(doc: dict) -> str:
    return doc.get("target_roles", [""])[0] if doc.get("target_roles") else "Software Engineer"


async def _run_resume_agent(content: bytes, filename: str):
    """Resume Agent: verify + extract without the LLM. Any bad upload gets the same message."""
    try:
        return await asyncio.to_thread(resume_agent.run, content, filename)
    except InvalidDocumentError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


async def _focus_for(profile: dict, interests: list) -> list:
    """Resume Context Agent: which skills the test rounds target (local embeddings, no LLM)."""
    return await asyncio.to_thread(select_focus_skills, profile, interests)


async def _store_resume_result(db, doc: dict, student_id: str, analysis: dict, profile: dict, stored_filename=None):
    session_id = str(doc["_id"])
    focus = await _focus_for(profile, doc.get("interests") or [])
    # The test rounds use the agent's focus skills, not the old keyword list.
    skills = [f["skill"] for f in focus] or analysis.get("technical_skills", [])
    updates = {
        "resume_analysis": analysis,
        "resume_profile": profile,
        "focus_skills": focus,
        "resume_skills": skills,
        "step": "assessment_build",
    }
    if stored_filename:
        updates["resume_file"] = stored_filename
    await _save_session(db, session_id, student_id, updates)
    return {
        "session_id": session_id,
        "parsed_skills": skills,
        "ats_score": analysis.get("ats_score"),
        "resume_profile": profile,
        "focus_skills": focus,
        "step": "assessment_build",
    }


@router.post("/sessions/{session_id}/use-existing-resume")
async def use_existing_resume(session_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")

    record = await resume_storage.get_resume_record(user["id"])
    if not record or not record.get("analysis"):
        raise HTTPException(status_code=404, detail="Upload a resume first from Resume page or here")

    # The Resume Agent re-reads the saved file: no LLM call, and old unvalidated uploads get checked.
    stored = record.get("stored_filename")
    content = await resume_storage.read_resume_bytes(stored) if stored else None
    if content is None:
        raise HTTPException(status_code=404, detail="Resume file missing. Please upload your resume here.")
    result = await _run_resume_agent(content, record.get("original_filename") or stored)
    analysis = record["analysis"]
    if not analysis.get("resume_validation", {}).get("is_resume"):
        analysis = build_analysis(result.text, result.validation, target_role=_target_role(doc))
        await resume_storage.save_analysis(user["id"], analysis, record["id"])
    return await _store_resume_result(db, doc, user["id"], analysis, result.profile)


@router.post("/sessions/{session_id}/generate-assessment", dependencies=[Depends(track_llm_usage, scope="function")])
async def generate_session_assessment(session_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    if not doc.get("interests"):
        raise HTTPException(status_code=400, detail="Complete interests step first")

    focus = doc.get("focus_skills")
    if focus is None and doc.get("resume_profile"):
        focus = await _focus_for(doc["resume_profile"], doc.get("interests") or [])
    skills = [f["skill"] for f in focus or []] or doc.get("resume_skills", [])
    assessment = await build_personalized_assessment(doc.get("interests", []), skills,
                                                     focus=focus, profile=doc.get("resume_profile"))
    updated = await _save_session(
        db,
        session_id,
        user["id"],
        {
            "assessment": assessment,
            "step": "mcq",
            "status": "in_progress",
            "interview_index": 0,
            "interview_transcript": [],
            "answers": {"mcq": {}, "coding": {}, "interview": {}},
        },
    )
    return {
        "session_id": session_id,
        "assessment": strip_hidden_assessment(updated.get("assessment", {})),
        "focus_skills": assessment.get("focus_skills", []),
    }


@router.post("/sessions/{session_id}/submit/mcq")
async def submit_mcq(session_id: str, body: McqAnswers, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc or not doc.get("assessment"):
        raise HTTPException(status_code=404, detail="Assessment not ready")

    answers = doc.get("answers") or {"mcq": {}, "coding": {}, "interview": {}}
    answers["mcq"] = body.answers
    await _save_session(db, session_id, user["id"], {"answers": answers, "step": "coding"})
    return {"session_id": session_id, "step": "coding"}


@router.post("/sessions/{session_id}/submit/coding", dependencies=[Depends(track_llm_usage, scope="function")])
async def submit_coding(session_id: str, body: CodingAnswers, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc or not doc.get("assessment"):
        raise HTTPException(status_code=404, detail="Assessment not ready")

    answers = doc.get("answers") or {"mcq": {}, "coding": {}, "interview": {}}
    answers["coding"] = body.answers
    updated = await _save_session(
        db,
        session_id,
        user["id"],
        {"answers": answers, "step": "interview", "interview_index": 0, "interview_transcript": [],
         "interview_state": None},
    )
    first = await next_practice_turn(updated, answer_text="")
    await _save_session(
        db,
        session_id,
        user["id"],
        {
            "interview_transcript": updated.get("interview_transcript", []),
            "interview_index": updated.get("interview_index", 0),
            "interview_state": updated.get("interview_state"),
        },
    )
    return {"session_id": session_id, "step": "interview", "interview": first}


_AUDIO_SUFFIX = {"audio/webm": ".webm", "audio/ogg": ".ogg", "audio/mp4": ".m4a", "audio/mpeg": ".mp3", "audio/wav": ".wav"}


@router.post("/sessions/{session_id}/interview/audio")
async def interview_audio(session_id: str, audio: UploadFile = File(...), wait_ms: int = Form(0),
                          user=Depends(require_roles("student"))):
    """P2: transcribe one spoken answer and measure how it was said. The audio is deleted right away.

    Nothing is saved here; the browser sends the signed measures back with the answer, so they are
    stored in the same write as the transcript.
    """
    from app.agents import coaching_agent
    from app.services import transcription

    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    if doc.get("step") != "interview":
        raise HTTPException(status_code=409, detail="The interview is not running")
    data = await audio.read(settings.MAX_ANSWER_AUDIO_MB * 1024 * 1024 + 1)
    if len(data) > settings.MAX_ANSWER_AUDIO_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail="The recording is too long")
    if not data:
        raise HTTPException(status_code=400, detail="Empty recording")
    content_type = (audio.content_type or "").split(";")[0].strip()
    fd, path = tempfile.mkstemp(suffix=_AUDIO_SUFFIX.get(content_type, ".webm"), prefix="answer-")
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
    return {"speech": metrics, "sig": coaching_agent.sign(settings.SECRET_KEY, session_id, metrics)}


@router.post("/sessions/{session_id}/interview/respond", dependencies=[Depends(track_llm_usage, scope="function")])
async def interview_respond(session_id: str, body: InterviewAnswer, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")

    from app.agents import coaching_agent

    transcript = doc.get("interview_transcript") or []
    if transcript and body.transcript:
        transcript[-1]["answer"] = body.transcript
    if transcript:
        # Signed measures from /interview/audio are kept; otherwise only the recording length is trusted.
        if coaching_agent.verify(settings.SECRET_KEY, session_id, body.speech, body.speech_sig):
            transcript[-1]["speech"] = body.speech
            # Whisper hears a spoken answer better than the browser's live recognition, so Aria reads
            # its text, unless most of the answer was typed rather than spoken.
            heard = (body.speech.get("text") or "").strip()
            if heard and len(heard.split()) >= 0.7 * len((body.transcript or "").split()):
                transcript[-1]["answer"] = heard
        else:
            transcript[-1].pop("speech", None)
            fallback = coaching_agent.browser_metrics(body.speech)
            if fallback:
                transcript[-1]["speech"] = fallback
        gaze = coaching_agent.clean_gaze(body.gaze)
        if gaze:
            if gaze.get("answer"):
                transcript[-1]["gaze"] = gaze["answer"]
            doc["coaching_gaze"] = {k: v for k, v in gaze.items() if k != "answer"}

    doc["interview_transcript"] = transcript
    turn = await next_practice_turn(doc, answer_text=(transcript[-1].get("answer") if transcript else "") or body.transcript)
    updates = {
        "interview_transcript": doc.get("interview_transcript", []),
        "interview_index": doc.get("interview_index", 0),
        "interview_state": doc.get("interview_state"),
        "coaching_gaze": doc.get("coaching_gaze"),
    }
    if turn.get("completed"):
        updates["step"] = "report_pending"
    doc = await _save_session(db, session_id, user["id"], updates) or doc

    if turn.get("completed"):
        jobs = await db.jobs.find({"status": "Active"}).to_list(length=200)
        report = await finalize_session(doc, jobs)
        await _save_session(
            db,
            session_id,
            user["id"],
            {"report": report, "step": "report", "status": "completed"},
        )
        turn["report"] = report
        return {"session_id": session_id, "interview": turn, "report": report}

    return {"session_id": session_id, "interview": turn}


@router.post("/sessions/{session_id}/finalize", dependencies=[Depends(track_llm_usage, scope="function")])
async def finalize_report(session_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    if doc.get("report"):
        return {"session_id": session_id, "report": doc["report"]}

    jobs = await db.jobs.find({"status": "Active"}).to_list(length=200)
    report = await finalize_session(doc, jobs)
    await _save_session(
        db,
        session_id,
        user["id"],
        {"report": report, "step": "report", "status": "completed"},
    )
    return {"session_id": session_id, "report": report}


@router.get("/sessions/{session_id}/matched-jobs")
async def matched_jobs(session_id: str, user=Depends(require_roles("student"))):
    db = await get_database()
    doc = await _find_session(db, session_id, user["id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    report = doc.get("report") or {}
    return {
        "session_id": session_id,
        "eligible_companies": report.get("eligible_companies", []),
        "companies_unlock_with_improvement": report.get("companies_unlock_with_improvement", []),
        "improvement_areas": report.get("improvement_areas_for_opportunities", []),
        "performance_report": report.get("performance_report"),
    }
