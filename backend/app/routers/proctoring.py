"""Proctoring Agent API: the browser reports violation events; the policy decides the action."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.config import settings
from app.database import get_database
from app.dependencies import require_roles
from app.services.proctoring_policy import POLICY, record

router = APIRouter()


# Bump when the consent text in the studio changes; the version is stored with each consent.
CONSENT_VERSION = "2026-12-13.2"


class Consent(BaseModel):
    version: str


class ProctorEvent(BaseModel):
    type: str
    at: str = ""
    snapshot: str = ""


def _collection(db, context: str):
    if context == "skill":
        return db.skill_analysis_sessions
    if context == "job":
        return db.applications
    raise HTTPException(status_code=404, detail="Unknown assessment type")


async def _owned(context: str, assessment_id: str, user: dict):
    db = await get_database()
    collection = _collection(db, context)
    query = {"_id": str(assessment_id), "student_id": user["id"]}
    doc = await collection.find_one(query)
    if not doc:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return collection, query, doc


@router.post("/{context}/{assessment_id}/consent")
async def give_consent(context: str, assessment_id: str, body: Consent, user=Depends(require_roles("student"))):
    """M9: the student agreed to monitoring after reading what is checked, stored and for how long."""
    if body.version != CONSENT_VERSION:
        raise HTTPException(status_code=409, detail="The consent text has changed; reload the page and read it again")
    collection, query, doc = await _owned(context, assessment_id, user)
    now = datetime.now(timezone.utc).isoformat()
    proctoring = {**(doc.get("proctoring") or {}), "consent": {"version": body.version, "at": now}}
    await collection.update_one(query, {"$set": {"proctoring": proctoring, "updated_at": now}})
    return {"consent": proctoring["consent"], "retention_days": settings.PROCTORING_RETENTION_DAYS}


def _require_consent(doc: dict) -> dict:
    proctoring = doc.get("proctoring") or {}
    if not proctoring.get("consent"):
        raise HTTPException(status_code=403, detail="Monitoring consent is required before the test")
    return proctoring


@router.post("/{context}/{assessment_id}/identity")
async def identity_reference(context: str, assessment_id: str, user=Depends(require_roles("student"))):
    """M8: a face reference was taken in the browser. Only the time is stored, never face data."""
    collection, query, doc = await _owned(context, assessment_id, user)
    proctoring = _require_consent(doc)
    now = datetime.now(timezone.utc).isoformat()
    proctoring = {**proctoring, "identity": {"captured_at": now, "method": "face descriptor compared in the browser"}}
    await collection.update_one(query, {"$set": {"proctoring": proctoring, "updated_at": now}})
    return {"identity": proctoring["identity"]}


@router.post("/{context}/{assessment_id}/events")
async def report_event(context: str, assessment_id: str, body: ProctorEvent, user=Depends(require_roles("student"))):
    if body.type not in POLICY:
        raise HTTPException(status_code=400, detail="Unknown proctoring event")
    collection, query, doc = await _owned(context, assessment_id, user)
    _require_consent(doc)
    now = datetime.now(timezone.utc).isoformat()
    proctoring, decision = record(doc.get("proctoring"), body.type, body.at or now, body.snapshot)
    await collection.update_one(query, {"$set": {"proctoring": proctoring, "updated_at": now}})
    return decision
