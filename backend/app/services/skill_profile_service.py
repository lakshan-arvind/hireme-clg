"""Derive skill gaps, course plans, and dashboard skill profile from assessment results."""
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.services.course_recommendation_service import recommend_courses_for_gaps, recommend_courses_for_skill
from app.services.interviewer import STAGES
from app.database import get_database


SOFT_SKILL_KEYWORDS = {"communication", "interview", "team", "leadership", "collaboration"}
DOMAIN_KEYWORDS = {"system design", "cloud", "architecture", "mlops", "devops", "aws"}


def _severity(gap: int) -> str:
    if gap >= 20:
        return "critical"
    if gap >= 10:
        return "moderate"
    return "low"


def _categorize_skill(name: str) -> str:
    low = name.lower()
    if any(k in low for k in SOFT_SKILL_KEYWORDS):
        return "soft"
    if any(k in low for k in DOMAIN_KEYWORDS):
        return "domain"
    return "technical"


def derive_skill_gaps(
    section_scores: Dict[str, int],
    focus_skills: List[str],
    improvement_areas: List[dict],
    overall_score: int,
    performance_threshold: int = 65,
) -> List[Dict[str, Any]]:
    gaps: List[Dict[str, Any]] = []
    required_base = 75

    section_skill_map = {
        "mcq": ("Technical fundamentals", section_scores.get("mcq", 0)),
        "coding": ("Coding & problem solving", section_scores.get("coding", 0)),
        "interview": ("Communication & interview depth", section_scores.get("interview", 0)),
    }
    for _key, (label, current) in section_skill_map.items():
        if current < required_base:
            gap_pts = required_base - current
            courses = recommend_courses_for_skill(label, limit=2)
            gaps.append(
                {
                    "skill": label,
                    "required": required_base,
                    "current": current,
                    "gap": gap_pts,
                    "severity": _severity(gap_pts),
                    "impact": f"Below target for {label.lower()} — affects screening at many employers",
                    "recommendation": courses[0]["title"] if courses else "Targeted practice module",
                    "course_url": courses[0]["url"] if courses else "",
                    "source": "assessment_section",
                }
            )

    for area in improvement_areas:
        name = area.get("area", "").replace("Skill: ", "").strip()
        if not name or name.startswith("Assessment"):
            continue
        cur = _parse_pct(area.get("current_level", ""), default=max(40, overall_score - 10))
        tgt = _parse_pct(area.get("target_level", ""), default=performance_threshold + 5)
        gap_pts = max(0, tgt - cur)
        if gap_pts < 5:
            continue
        courses = recommend_courses_for_skill(name, limit=1)
        gaps.append(
            {
                "skill": name,
                "required": tgt,
                "current": cur,
                "gap": gap_pts,
                "severity": _severity(gap_pts),
                "impact": area.get("impact", "Improves eligibility for additional roles"),
                "recommendation": courses[0]["title"] if courses else area.get("recommended_actions", [""])[0],
                "course_url": courses[0]["url"] if courses else "",
                "source": "improvement_area",
            }
        )

    for skill in focus_skills[:6]:
        est = _estimate_skill_level(skill, section_scores, overall_score)
        if est < 70:
            gap_pts = 70 - est
            if not any(g["skill"].lower() == skill.lower() for g in gaps):
                courses = recommend_courses_for_skill(skill, limit=1)
                gaps.append(
                    {
                        "skill": skill,
                        "required": 70,
                        "current": est,
                        "gap": gap_pts,
                        "severity": _severity(gap_pts),
                        "impact": f"Resume lists {skill} — assessment suggests strengthening proof",
                        "recommendation": courses[0]["title"] if courses else f"Practice {skill} projects",
                        "course_url": courses[0]["url"] if courses else "",
                        "source": "focus_skill",
                    }
                )

    gaps.sort(key=lambda g: g["gap"], reverse=True)
    return gaps[:12]


def _parse_pct(text: str, default: int = 50) -> int:
    if not text:
        return default
    digits = "".join(c for c in str(text) if c.isdigit())
    return int(digits[:3]) if digits else default


def _estimate_skill_level(skill: str, section_scores: Dict[str, int], overall: int) -> int:
    low = skill.lower()
    if any(k in low for k in ["python", "react", "ml", "sql", "javascript", "fastapi"]):
        return round(section_scores.get("mcq", overall) * 0.4 + section_scores.get("coding", overall) * 0.6)
    if any(k in low for k in ["communication", "interview"]):
        return section_scores.get("interview", overall)
    return round(overall * 0.7 + section_scores.get("mcq", overall) * 0.3)


def build_skill_profile_matrix(
    focus_skills: List[str],
    section_scores: Dict[str, int],
    overall_score: int,
) -> Dict[str, List[dict]]:
    now_label = datetime.now(timezone.utc).strftime("%b %d, %Y")
    technical: List[dict] = []
    soft: List[dict] = []
    domain: List[dict] = []

    for skill in focus_skills:
        level = _estimate_skill_level(skill, section_scores, overall_score)
        entry = {
            "name": skill,
            "level": level,
            "verified": True,
            "lastAssessed": now_label,
            "source": "skill_assessment",
            "color": "purple" if level >= 80 else "blue" if level >= 65 else "amber",
        }
        cat = _categorize_skill(skill)
        if cat == "soft":
            soft.append(entry)
        elif cat == "domain":
            domain.append(entry)
        else:
            technical.append(entry)

    if section_scores.get("interview"):
        soft.append(
            {
                "name": "Communication (assessed)",
                "level": section_scores["interview"],
                "verified": True,
                "lastAssessed": now_label,
                "source": "skill_assessment",
                "color": "cyan",
            }
        )
    if section_scores.get("coding"):
        domain.append(
            {
                "name": "Problem Solving (coding)",
                "level": section_scores["coding"],
                "verified": True,
                "lastAssessed": now_label,
                "source": "skill_assessment",
                "color": "emerald",
            }
        )

    return {"technical": technical, "soft": soft, "domain": domain}


def enrich_report_with_learning(report: dict, session: dict, performance_threshold: int = 65) -> dict:
    section_scores = report.get("section_scores", {})
    focus = report.get("verified_skills") or session.get("resume_skills", [])
    improvements = report.get("improvement_areas_for_opportunities", [])

    gaps = derive_skill_gaps(
        section_scores,
        focus,
        improvements,
        report.get("overall_score", 0),
        performance_threshold,
    )
    course_recs = recommend_courses_for_gaps(gaps)
    profile_matrix = build_skill_profile_matrix(focus, section_scores, report.get("overall_score", 0))

    report["skill_gaps"] = gaps
    report["course_recommendations"] = course_recs
    report["skill_profile_update"] = profile_matrix
    return report


def enrich_application_assessment_report(
    report: dict,
    app: dict,
    job: Optional[dict] = None,
    performance_threshold: int = 65,
) -> dict:
    """Attach skill gaps, courses, and profile matrix after a job application assessment."""
    profile = app.get("profile") or {}
    job_skills = list((job or {}).get("required_skills") or profile.get("technical_skills") or [])
    if not job_skills:
        job_skills = ["Python", "Problem Solving", "Communication"]

    improvements = []
    for line in report.get("improvements") or []:
        improvements.append(
            {
                "area": line if str(line).startswith("Skill:") else f"Skill: {line}",
                "current_level": f"{max(35, report.get('overall_score', 50) - 12)}%",
                "target_level": f"{performance_threshold + 10}%",
                "impact": f"Relevant for {app.get('job_title', 'this role')}",
                "recommended_actions": [str(line)],
            }
        )

    details = report.get("details") or {}
    for section, label in (("mcq", "Technical fundamentals"), ("coding", "Coding practice"), ("interview", "Interview communication")):
        section_score = report.get("section_scores", {}).get(section, 0)
        if section_score < performance_threshold + 5:
            improvements.append(
                {
                    "area": f"Assessment: {label}",
                    "current_level": f"{section_score}%",
                    "target_level": f"{performance_threshold + 10}%",
                    "impact": f"Section score below target for {app.get('job_title', 'role')}",
                    "recommended_actions": [f"Practice {label.lower()} drills"],
                }
            )

    stage_labels = {s["id"]: s["label"] for s in STAGES}
    for iv in details.get("interview") or []:
        if iv.get("score", 100) < 70:
            topic = stage_labels.get(iv.get("stage")) or iv.get("question", "")[:60]
            improvements.append(
                {
                    "area": f"Interview: {topic}",
                    "current_level": f"{iv.get('score', 50)}%",
                    "target_level": "75%",
                    "impact": "Strengthen STAR-style answers with metrics",
                    "recommended_actions": [iv.get("feedback") or "Add concrete project examples"],
                }
            )

    session = {"resume_skills": job_skills[:12]}
    report["verified_skills"] = job_skills[:12]
    report["improvement_areas_for_opportunities"] = improvements
    report = enrich_report_with_learning(report, session, performance_threshold)

    gaps = report.get("skill_gaps") or []
    report["structured_insights"] = {
        "readiness_level": (
            "Eligible to apply — performance meets threshold"
            if report.get("eligible")
            else "Build targeted skills before re-applying"
        ),
        "priority_learning": [g.get("skill") for g in gaps[:5]],
        "job_title": app.get("job_title", ""),
        "company": app.get("company_name", ""),
    }
    report["learning_roadmap"] = [
        {
            "skill": g.get("skill"),
            "severity": g.get("severity"),
            "gap_points": g.get("gap"),
            "action": g.get("recommendation"),
            "course_url": g.get("course_url", ""),
        }
        for g in gaps[:8]
    ]
    return report


async def sync_profile_from_report(student_id: str, report: dict, session_id: str = "") -> dict:
    if not student_id:
        return {}
    db = await get_database()
    payload = {
        "skill_profile": report.get("skill_profile_update", {}),
        "skill_gaps": report.get("skill_gaps", []),
        "course_recommendations": report.get("course_recommendations", []),
        "last_assessment_score": report.get("overall_score", 0),
        "last_assessment_at": datetime.now(timezone.utc).isoformat(),
        "last_assessment_session_id": session_id,
    }
    try:
        from bson import ObjectId

        await db.users.update_one({"_id": ObjectId(student_id)}, {"$set": payload})
    except Exception:
        await db.users.update_one({"_id": student_id}, {"$set": payload})
    return payload
