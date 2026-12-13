from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.database import get_database
from app.dependencies import require_roles, get_optional_user
from app.agents import jd_agent
from app.services.notification_service import create_notification

router = APIRouter()

from app.services.job_pipeline import STAGES as RECRUITMENT_STAGES, normalize as normalize_stage  # noqa: E402


class SkillRequirements(BaseModel):
    mandatory_skills: List[str] = []
    preferred_skills: List[str] = []
    proficiency_level: str = "Intermediate"
    qualification: str = ""
    certifications: List[str] = []
    experience: str = ""
    soft_skills: List[str] = []


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[List[str]] = None
    location: Optional[str] = None
    salary: Optional[str] = None
    opportunity_type: Optional[str] = None
    classification: Optional[str] = None
    category: Optional[str] = None
    work_mode: Optional[str] = None
    duration: Optional[str] = None
    deadline: Optional[str] = None
    responsibilities: Optional[List[str]] = None
    skill_requirements: Optional["SkillRequirements"] = None
    status: Optional[str] = None
    # J1: the structured job description (agreed JSON) and the employer's private hiring need.
    jd: Optional[dict] = None
    hiring_need: Optional[str] = None


JOB_STATUSES = {"Active", "Closed", "Draft"}


def is_deleted(doc: Optional[dict]) -> bool:
    """A posting removed by its company. The database only allows Active/Closed/Draft as a status, so a
    removed posting is Closed with a ``deleted`` flag (older local records may say status "Deleted")."""
    return bool(doc) and (bool(doc.get("deleted")) or doc.get("status") == "Deleted")


class JobPost(BaseModel):
    title: str
    description: str
    required_skills: List[str] = []
    location: str = "Remote"
    salary: Optional[str] = None
    opportunity_type: str = "job"
    classification: str = "Entry-level job"
    category: str = ""
    work_mode: str = "Hybrid"
    duration: str = "Full Time"
    deadline: str = ""
    responsibilities: List[str] = []
    skill_requirements: Optional[SkillRequirements] = None
    jd: Optional[dict] = None
    hiring_need: str = ""


class JDText(BaseModel):
    text: str


def _serialize_job(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "title": doc.get("title", ""),
        "description": doc.get("description", ""),
        "company": doc.get("company_name", ""),
        "company_id": doc.get("company_id", ""),
        "required_skills": doc.get("required_skills", []),
        "skills": doc.get("required_skills", []),
        "location": doc.get("location", ""),
        "salary": doc.get("salary", ""),
        "package": doc.get("salary", ""),
        "opportunity_type": doc.get("opportunity_type", "job"),
        "type": _map_type(doc.get("opportunity_type", "job")),
        "classification": doc.get("classification", ""),
        "category": doc.get("category", ""),
        "work_mode": doc.get("work_mode", "Hybrid"),
        "workMode": doc.get("work_mode", "Hybrid"),
        "duration": doc.get("duration", ""),
        "deadline": doc.get("deadline", ""),
        "status": doc.get("status", "Active"),
        "applicants_count": doc.get("applicants_count", 0),
        "applicantsCount": doc.get("applicants_count", 0),
        "responsibilities": doc.get("responsibilities", []),
        "overview": doc.get("description", ""),
        "skill_requirements": doc.get("skill_requirements", {}),
        "skillRequirements": {
            "mandatorySkills": doc.get("skill_requirements", {}).get("mandatory_skills", doc.get("required_skills", [])),
            "preferredSkills": doc.get("skill_requirements", {}).get("preferred_skills", []),
            "proficiencyLevel": doc.get("skill_requirements", {}).get("proficiency_level", "Intermediate"),
            "qualification": doc.get("skill_requirements", {}).get("qualification", ""),
            "experience": doc.get("skill_requirements", {}).get("experience", ""),
            "softSkills": doc.get("skill_requirements", {}).get("soft_skills", []),
        },
        "created_at": doc.get("created_at", ""),
        "posted_days_ago": _days_since(doc.get("created_at", "")),
        "industry": doc.get("industry", ""),
        "experience": (doc.get("skill_requirements") or {}).get("experience", ""),
        "jd": doc.get("jd"),
        "updated_at": doc.get("updated_at", ""),
        # Filled in per student by _attach_match; None means "not computable".
        "match_score": None,
        "matchPercentage": None,
    }


def _days_since(iso: str) -> int:
    try:
        created = datetime.fromisoformat(str(iso).replace("Z", "+00:00"))
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        return max(0, (datetime.now(timezone.utc) - created).days)
    except (TypeError, ValueError):
        return 0


def _map_type(opp_type: str) -> str:
    mapping = {
        "job": "Full-time Job",
        "internship": "Internship",
        "apprenticeship": "Apprenticeship",
        "project": "Live Project",
    }
    return mapping.get(opp_type, "Full-time Job")


def _calc_match(job_skills: list, student_skills: list) -> Optional[int]:
    """Share of the job's required skills the student has; None when either list is empty."""
    job_skills = [s for s in job_skills or [] if str(s).strip()]
    student_set = {str(s).strip().lower() for s in student_skills or [] if str(s).strip()}
    if not job_skills or not student_set:
        return None
    matched = sum(1 for s in job_skills if any(s.lower() in us or us in s.lower() for us in student_set))
    return round((matched / len(job_skills)) * 100)


def _student_skills(user: Optional[dict]) -> list:
    """Skills a student declared on their profile plus those verified by the Skill Analyser."""
    if not user or user.get("role") != "student":
        return []
    skills = list(user.get("skills") or [])
    profile = user.get("skill_profile") or {}
    if isinstance(profile, dict):
        for category in ("technical", "domain", "soft"):
            for entry in profile.get(category) or []:
                name = entry.get("name") if isinstance(entry, dict) else entry
                if name:
                    skills.append(name)
    return list(dict.fromkeys(skills))


def _attach_match(job: dict, student_skills: list) -> dict:
    score = _calc_match(job["required_skills"], student_skills)
    job["match_score"] = score
    job["matchPercentage"] = score
    return job


async def _company_details(db, company_id: str, cache: dict) -> dict:
    """Public facts from the posting company's own profile (nothing invented)."""
    if not company_id:
        return {}
    if company_id not in cache:
        doc = await db.users.find_one({"_id": str(company_id)}) or {}
        cache[company_id] = {
            "overview": doc.get("company_description", ""),
            "headquarters": doc.get("headquarters", "") or doc.get("location", ""),
            "employees": doc.get("company_size", ""),
            "website": doc.get("website", ""),
            "industry": doc.get("industry", ""),
        }
    return cache[company_id]


@router.get("/jobs")
async def list_jobs(
    skip: int = 0,
    limit: int = 100,
    search: str = "",
    opportunity_type: str = "",
    user=Depends(get_optional_user),
):
    db = await get_database()
    query = {"status": "Active"}
    if opportunity_type:
        query["opportunity_type"] = opportunity_type

    cursor = db.jobs.find(query).sort("created_at", -1).skip(skip).limit(limit)
    opportunities = []
    student_skills = _student_skills(user)
    companies: dict = {}

    async for doc in cursor:
        job = _serialize_job(doc)
        if search:
            hay = f"{job['title']} {job['company']} {' '.join(job['required_skills'])}".lower()
            if search.lower() not in hay:
                continue
        _attach_match(job, student_skills)
        job["company_details"] = await _company_details(db, job["company_id"], companies)
        job["industry"] = job["industry"] or job["company_details"].get("industry", "")
        opportunities.append(job)

    total = len(opportunities) if search else await db.jobs.count_documents(query)
    return {"total": total, "opportunities": opportunities}


@router.get("/jobs/{job_id}")
async def get_job(job_id: str, user=Depends(get_optional_user)):
    db = await get_database()
    doc = await db.jobs.find_one({"_id": job_id})
    if not doc or is_deleted(doc) or (doc.get("status") != "Active" and not (user and user.get("id") == doc.get("company_id"))):
        raise HTTPException(status_code=404, detail="Job not found")
    job = _serialize_job(doc)
    _attach_match(job, _student_skills(user))
    job["company_details"] = await _company_details(db, job["company_id"], {})
    job["industry"] = job["industry"] or job["company_details"].get("industry", "")
    return job


@router.post("/jobs")
async def create_job(job: JobPost, user=Depends(require_roles("company"))):
    db = await get_database()
    if job.jd:
        _apply_jd(job, jd_agent.clean(job.jd))
    skill_req = job.skill_requirements.model_dump() if job.skill_requirements else {}
    all_skills = list(job.required_skills)
    if skill_req.get("mandatory_skills"):
        all_skills.extend(skill_req["mandatory_skills"])
    all_skills = list(dict.fromkeys([s.strip() for s in all_skills if s.strip()]))

    doc = {
        "title": job.title,
        "description": job.description,
        "required_skills": all_skills,
        "location": job.location,
        "salary": job.salary or "",
        "opportunity_type": job.opportunity_type,
        "classification": job.classification,
        "category": job.category,
        "work_mode": job.work_mode,
        "duration": job.duration,
        "deadline": job.deadline,
        "responsibilities": job.responsibilities,
        "skill_requirements": skill_req,
        "jd": job.jd,
        "hiring_need": (job.hiring_need or "").strip()[:1000],
        "company_id": user["id"],
        "company_name": user.get("organization", user.get("name", "Company")),
        "industry": user.get("industry", ""),
        "status": "Active",
        "applicants_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await db.jobs.insert_one(doc)
    return {"status": "created", "job_id": str(result.inserted_id),
            "job": {**_serialize_job({**doc, "_id": result.inserted_id}), "hiring_need": doc.get("hiring_need", "")}}


def _apply_jd(job: "JobPost", jd: dict) -> None:
    """Fill the posting's flat fields from the structured job description (the JSON wins where it has a value)."""
    fields = jd_agent.job_fields(jd)
    job.jd = jd
    job.title = job.title or fields["title"]
    job.description = job.description or fields["description"]
    job.required_skills = list(dict.fromkeys([*fields["required_skills"], *job.required_skills]))
    job.responsibilities = fields["responsibilities"] or job.responsibilities
    if fields["location"] and job.location in ("", "Remote"):
        job.location = fields["location"]
    job.salary = job.salary or fields["salary"]
    job.skill_requirements = SkillRequirements(**fields["skill_requirements"])


@router.post("/jobs/extract-jd")
async def extract_job_description(body: JDText, user=Depends(require_roles("company"))):
    """J1: a pasted job description, in any form, as the agreed JSON plus the posting's form fields."""
    if len(body.text.strip()) < 40:
        raise HTTPException(status_code=400, detail="Paste the full job description (at least a few lines).")
    jd = await jd_agent.extract(body.text)
    return {"jd": jd, "fields": jd_agent.job_fields(jd), "groups": jd_agent.requirement_groups(jd)}


async def _notify_applicants(db, job_id: str, title: str, message: str, data: dict) -> int:
    """Tell everyone who applied to a posting (resume uploaded or further) that it changed."""
    sent = set()
    async for app in db.applications.find({"opportunity_id": job_id}):
        sid = app.get("student_id")
        if sid and sid not in sent and (app.get("resume_filename") or app.get("assessment_completed")):
            sent.add(sid)
            await create_notification(sid, title, message, "Applications", {**data, "opportunity_id": job_id,
                                                                             "application_id": str(app["_id"])})
    return len(sent)


@router.get("/my-postings")
async def my_postings(user=Depends(require_roles("company"))):
    db = await get_database()
    # Live counts from applications so the numbers always match the applicant lists.
    counts: dict = {}
    async for app in db.applications.find({"company_id": user["id"]}):
        if not app.get("profile"):
            continue
        c = counts.setdefault(str(app.get("opportunity_id", "")), {"applicants": 0, "shortlisted": 0})
        c["applicants"] += 1
        if normalize_stage(app) in ("Shortlisted", "Interview", "Selected"):
            c["shortlisted"] += 1

    cursor = db.jobs.find({"company_id": user["id"]}).sort("created_at", -1)
    items = []
    async for doc in cursor:
        if is_deleted(doc):
            continue
        job = _serialize_job(doc)
        c = counts.get(job["id"], {"applicants": 0, "shortlisted": 0})
        job["applicants_count"] = job["applicantsCount"] = c["applicants"]
        job["shortlisted_count"] = job["shortlistedCount"] = c["shortlisted"]
        job["hiring_need"] = doc.get("hiring_need", "")  # the employer's own, never shown to students
        items.append(job)
    return {"opportunities": items, "total": len(items)}


@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str, user=Depends(require_roles("company"))):
    db = await get_database()
    job = await db.jobs.find_one({"_id": job_id, "company_id": user["id"]})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or not authorized")
    if await db.applications.count_documents({"opportunity_id": job_id}):
        # Applicants keep their history and reports: the posting is removed from every list instead.
        now = datetime.now(timezone.utc).isoformat()
        await db.jobs.update_one({"_id": job_id}, {"$set": {"status": "Closed", "deleted": True, "deleted_at": now, "updated_at": now}})
        notified = await _notify_applicants(
            db, job_id, "Job posting removed",
            f"{job.get('company_name', 'The company')} removed the posting for {job.get('title', 'a role')}. "
            "Your application history and reports stay in your tracker.",
            {"change": "deleted"})
        return {"status": "deleted", "notified": notified}
    result = await db.jobs.delete_one({"_id": job_id, "company_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Job not found or not authorized")
    return {"status": "deleted"}


@router.patch("/jobs/{job_id}")
async def update_job(job_id: str, body: JobUpdate, user=Depends(require_roles("company"))):
    """Edit, close or re-open one of the employer's own postings (FR-JOB-03)."""
    db = await get_database()
    doc = await db.jobs.find_one({"_id": job_id, "company_id": user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Job not found or not authorized")
    if is_deleted(doc):
        raise HTTPException(status_code=404, detail="Job not found or not authorized")
    if body.jd:
        jd = jd_agent.clean(body.jd)
        fields = jd_agent.job_fields(jd)
        body.jd = jd
        body.required_skills = body.required_skills or fields["required_skills"]
        body.responsibilities = body.responsibilities if body.responsibilities is not None else fields["responsibilities"]
        body.skill_requirements = body.skill_requirements or SkillRequirements(**fields["skill_requirements"])
        body.title = body.title or fields["title"] or None
        body.description = body.description if body.description is not None else (fields["description"] or None)
        body.location = body.location or fields["location"] or None
        body.salary = body.salary or fields["salary"] or None
    updates = body.model_dump(exclude_none=True)
    if "hiring_need" in updates:
        updates["hiring_need"] = updates["hiring_need"].strip()[:1000]
    if "status" in updates and updates["status"] not in JOB_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Use one of: {sorted(JOB_STATUSES)}")
    if "skill_requirements" in updates:
        mandatory = updates["skill_requirements"].get("mandatory_skills") or []
        base = updates.get("required_skills", doc.get("required_skills", []))
        updates["required_skills"] = list(dict.fromkeys(s.strip() for s in [*base, *mandatory] if s.strip()))
    if not updates:
        return {"status": "unchanged", "job": _serialize_job(doc)}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.jobs.update_one({"_id": job_id}, {"$set": updates})
    fresh = await db.jobs.find_one({"_id": job_id})
    changed = [LABELS[k] for k in updates if k in LABELS and updates[k] != doc.get(k)]
    notified = 0
    if changed:
        what = "closed" if updates.get("status") == "Closed" else ("re-opened" if updates.get("status") == "Active"
                                                                   and doc.get("status") == "Closed" else "updated")
        notified = await _notify_applicants(
            db, job_id, f"Job posting {what}",
            f"{fresh.get('company_name', 'The company')} {what} the posting for {fresh.get('title', 'a role')}"
            + (f": {', '.join(c for c in changed if c != 'status')} changed." if what == "updated" else "."),
            {"change": what, "fields": changed})
    return {"status": "updated", "job": {**_serialize_job(fresh), "hiring_need": fresh.get("hiring_need", "")},
            "notified": notified}


LABELS = {"title": "title", "description": "description", "required_skills": "required skills",
          "location": "location", "salary": "salary", "deadline": "deadline", "work_mode": "work mode",
          "responsibilities": "responsibilities", "skill_requirements": "skill requirements", "jd": "job description",
          "status": "status", "classification": "classification", "duration": "duration"}
