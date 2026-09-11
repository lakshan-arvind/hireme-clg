"""Rank job opportunities using embeddings, skill graph, and weighted scoring."""
from typing import Any, Dict, List

from app.services.embedding_service import embedding_match_score
from app.services.skills_graph import graph_overlap_score


def _job_skills(job: dict) -> List[str]:
    skills = list(job.get("required_skills") or job.get("skills") or [])
    sr = job.get("skill_requirements") or job.get("skillRequirements") or {}
    if isinstance(sr, dict):
        skills.extend(sr.get("mandatory_skills") or sr.get("mandatorySkills") or [])
        skills.extend(sr.get("preferred_skills") or sr.get("preferredSkills") or [])
    return list(dict.fromkeys(s for s in skills if s))


def _job_text(job: dict) -> str:
    parts = [
        job.get("title", ""),
        job.get("description", "") or job.get("overview", ""),
        " ".join(_job_skills(job)),
        job.get("category", ""),
    ]
    return " ".join(p for p in parts if p)


def _missing_skills(candidate_skills: List[str], required: List[str]) -> List[str]:
    cand = {s.lower() for s in candidate_skills}
    missing = []
    for req in required:
        r = req.lower()
        if r in cand or any(r in c or c in r for c in cand):
            continue
        missing.append(req)
    return missing


def rank_jobs_for_candidate(
    candidate_skills: List[str],
    interests: List[str],
    assessment_summary: str,
    jobs: List[dict],
    limit: int = 10,
) -> List[Dict[str, Any]]:
    candidate_text = " ".join(
        [
            " ".join(candidate_skills),
            " ".join(interests),
            assessment_summary,
        ]
    ).strip()

    ranked: List[Dict[str, Any]] = []
    for job in jobs:
        if job.get("status") not in (None, "Active", "active", ""):
            continue
        req = _job_skills(job)
        embed_score = embedding_match_score(candidate_text, _job_text(job)) * 100
        graph_score = graph_overlap_score(candidate_skills + interests, req) * 100
        # Weighted ranking model (tunable coefficients)
        match_score = round(embed_score * 0.45 + graph_score * 0.55)
        ranked.append(
            {
                "job_id": str(job.get("_id") or job.get("id", "")),
                "title": job.get("title", ""),
                "company": job.get("company_name") or job.get("company", ""),
                "location": job.get("location", ""),
                "opportunity_type": job.get("opportunity_type", "job"),
                "required_skills": req[:8],
                "match_score": min(99, max(35, match_score)),
                "embedding_score": round(embed_score),
                "graph_score": round(graph_score),
                "match_reason": _match_reason(match_score, req, candidate_skills),
            }
        )

    ranked.sort(key=lambda x: x["match_score"], reverse=True)
    return ranked[:limit]


def classify_opportunities_by_assessment(
    candidate_skills: List[str],
    interests: List[str],
    assessment_summary: str,
    jobs: List[dict],
    overall_score: int,
    section_scores: Dict[str, int],
    performance_threshold: int = 65,
    eligible_limit: int = 8,
    stretch_limit: int = 8,
) -> Dict[str, Any]:
    """
    Split opportunities by assessment performance + skill fit.
    - eligible_now: meets minimum assessment bar and role readiness
    - unlock_with_improvement: attractive roles blocked by scores or skill gaps
    """
    ranked = rank_jobs_for_candidate(
        candidate_skills, interests, assessment_summary, jobs, limit=max(eligible_limit + stretch_limit, 20)
    )

    eligible_now: List[Dict[str, Any]] = []
    unlock_with_improvement: List[Dict[str, Any]] = []

    for job in ranked:
        req = job.get("required_skills") or []
        gaps = _missing_skills(candidate_skills, req)
        readiness = round(job["match_score"] * 0.55 + overall_score * 0.45)
        job = {**job, "readiness_score": readiness, "skill_gaps": gaps[:6]}

        blockers: List[str] = []
        if overall_score < performance_threshold:
            blockers.append(
                f"Overall assessment is {overall_score}% — reach at least {performance_threshold}% for recruiter shortlists"
            )
        if section_scores.get("coding", 0) < 60:
            blockers.append(
                f"Coding section is {section_scores.get('coding', 0)}% — practice timed problems and sandbox tests"
            )
        if section_scores.get("interview", 0) < 60:
            blockers.append(
                f"Interview section is {section_scores.get('interview', 0)}% — use STAR examples and technical depth"
            )
        if section_scores.get("mcq", 0) < 60:
            blockers.append(
                f"Knowledge (MCQ) is {section_scores.get('mcq', 0)}% — review core concepts for your target roles"
            )
        if gaps:
            blockers.append(f"Close skill gaps: {', '.join(gaps[:4])}")

        job["performance_blockers"] = blockers
        job["assessment_overall"] = overall_score

        meets_bar = overall_score >= performance_threshold and readiness >= 62
        if meets_bar:
            job["eligibility_status"] = "eligible"
            job["match_reason"] = (
                f"Your {overall_score}% assessment and {readiness}% role readiness meet typical screening bars"
            )
            eligible_now.append(job)
        else:
            job["eligibility_status"] = "needs_improvement"
            if not blockers:
                blockers.append("Increase role readiness score with stronger projects and reassessment")
            job["improvement_to_unlock"] = blockers
            unlock_with_improvement.append(job)

    eligible_now.sort(key=lambda x: x["readiness_score"], reverse=True)
    unlock_with_improvement.sort(key=lambda x: x["match_score"], reverse=True)

    return {
        "eligible_companies": eligible_now[:eligible_limit],
        "companies_unlock_with_improvement": unlock_with_improvement[:stretch_limit],
        "all_ranked": ranked[: eligible_limit + stretch_limit],
    }


def _match_reason(score: int, required: List[str], candidate: List[str]) -> str:
    cand_lower = {s.lower() for s in candidate}
    overlap = [s for s in required if s.lower() in cand_lower or any(s.lower() in c for c in cand_lower)]
    if score >= 80 and overlap:
        return f"Strong alignment on {', '.join(overlap[:3])}"
    if score >= 65:
        return "Good skill fit with room to strengthen 1–2 areas"
    return "Stretch role — upskill on key requirements to improve fit"
