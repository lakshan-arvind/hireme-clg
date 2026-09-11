"""Rubric-based evaluation with evidence extraction and LLM narrative."""
from typing import Any, Dict, List, Optional

from app.services.llm_service import call_llm_json, call_llm


RUBRIC = {
    "mcq": {"weight": 0.30, "label": "Technical knowledge"},
    "coding": {"weight": 0.35, "label": "Coding & problem solving"},
    "interview": {"weight": 0.35, "label": "Communication & depth"},
}


def extract_evidence(section: str, details: list) -> List[str]:
    evidence: List[str] = []
    if section == "mcq":
        for d in details:
            if d.get("correct"):
                evidence.append(f"Correct: {d.get('question', '')[:80]}")
            else:
                evidence.append(f"Missed: {d.get('question', '')[:80]}")
    elif section == "coding":
        for d in details:
            evidence.append(
                f"{d.get('id', 'task')}: score {d.get('score', 0)}% — {d.get('feedback', '')}"
            )
    elif section == "interview":
        for d in details:
            evidence.append(
                f"Interview Q: {d.get('question', '')[:60]}… score {d.get('score', 0)}%"
            )
    return evidence[:12]


def compute_weighted_score(section_scores: Dict[str, int]) -> int:
    total = 0.0
    for key, meta in RUBRIC.items():
        total += section_scores.get(key, 0) * meta["weight"]
    return round(total)


def build_improvement_areas_for_opportunities(
    overall_score: int,
    section_scores: Dict[str, int],
    improvements: List[str],
    stretch_opportunities: List[dict],
    performance_threshold: int = 65,
) -> List[Dict[str, Any]]:
    """Actionable gaps to unlock additional companies beyond current assessment performance."""
    areas: List[Dict[str, Any]] = []

    if overall_score < performance_threshold:
        areas.append(
            {
                "area": "Assessment readiness (overall)",
                "current_level": f"{overall_score}%",
                "target_level": f"{performance_threshold}%+",
                "impact": "Unlocks shortlist eligibility at more hiring partners",
                "recommended_actions": improvements[:3]
                or [
                    "Retake the skill analysis after focused practice",
                    "Target consistent scores above 65% in all sections",
                ],
            }
        )

    section_labels = {
        "mcq": "Technical knowledge (MCQ)",
        "coding": "Coding & sandbox tests",
        "interview": "AI interview communication",
    }
    for key, label in section_labels.items():
        score = section_scores.get(key, 0)
        if score < 70:
            areas.append(
                {
                    "area": label,
                    "current_level": f"{score}%",
                    "target_level": "70%+",
                    "impact": "Required for technical and HR interview rounds at most companies",
                    "recommended_actions": [
                        f"Dedicated weekly practice on {label.lower()}",
                        "Review evidence items in your performance report and fix weak topics",
                    ],
                }
            )

    gap_counts: Dict[str, int] = {}
    for opp in stretch_opportunities:
        for sk in opp.get("skill_gaps") or []:
            gap_counts[sk] = gap_counts.get(sk, 0) + 1
    for skill, count in sorted(gap_counts.items(), key=lambda x: -x[1])[:6]:
        areas.append(
            {
                "area": f"Skill: {skill}",
                "current_level": "Gap vs. role requirements",
                "target_level": "Verified via project or reassessment",
                "impact": f"Blocks or lowers fit for {count} role(s) you could otherwise pursue",
                "recommended_actions": [
                    f"Add a portfolio project demonstrating {skill}",
                    f"Complete training module for {skill} then retake assessment",
                ],
            }
        )

    return areas[:10]


def _performance_verdict(overall: int) -> str:
    if overall >= 85:
        return "Excellent — strong across assessment dimensions"
    if overall >= 70:
        return "Good — competitive for many entry and mid-level roles"
    if overall >= 55:
        return "Developing — selective eligibility; focus on listed improvement areas"
    return "Early stage — prioritize fundamentals before high-volume applications"


async def build_detailed_report(
    student_name: str,
    interests: List[str],
    skills: List[str],
    section_scores: Dict[str, int],
    section_details: Dict[str, list],
    strengths: List[str],
    improvements: List[str],
    opportunity_classification: Dict[str, Any],
) -> Dict[str, Any]:
    overall = compute_weighted_score(section_scores)
    eligible = opportunity_classification.get("eligible_companies", [])
    stretch = opportunity_classification.get("companies_unlock_with_improvement", [])
    improvement_areas = build_improvement_areas_for_opportunities(
        overall, section_scores, improvements, stretch
    )
    evidence = {
        "mcq": extract_evidence("mcq", section_details.get("mcq", [])),
        "coding": extract_evidence("coding", section_details.get("coding", [])),
        "interview": extract_evidence("interview", section_details.get("interview", [])),
    }

    rubric_breakdown = [
        {
            "dimension": RUBRIC[k]["label"],
            "score": section_scores.get(k, 0),
            "weight": int(RUBRIC[k]["weight"] * 100),
        }
        for k in RUBRIC
    ]

    llm_summary = await call_llm(
        f"Write a student PERFORMANCE REPORT (not a job list) for {student_name}.\n"
        f"Interests: {', '.join(interests)}\n"
        f"Skills: {', '.join(skills)}\n"
        f"Scores — MCQ {section_scores.get('mcq')}%, Coding {section_scores.get('coding')}%, "
        f"Interview {section_scores.get('interview')}%, Overall {overall}%.\n"
        f"Strengths: {', '.join(strengths)}. Improvements: {', '.join(improvements)}.\n"
        f"They are currently eligible for {len(eligible)} companies based on assessment; "
        f"{len(stretch)} more roles need improvement.\n"
        "Structure: (1) performance summary (2) section analysis (3) what to improve to access more companies. "
        "Do not invent company names.",
        max_tokens=900,
    )

    structured = await call_llm_json(
        "Return JSON with keys: readiness_level (string), top_3_actions (array of strings), "
        f"skill_focus (array). Context: overall {overall}%, skills {skills}, interests {interests}."
    )

    performance_report = {
        "student_name": student_name,
        "overall_score": overall,
        "verdict": _performance_verdict(overall),
        "section_scores": section_scores,
        "rubric_breakdown": rubric_breakdown,
        "strengths": strengths,
        "weaknesses": improvements,
        "evidence": evidence,
        "interests": interests,
        "skills_profile": skills,
    }

    return {
        "overall_score": overall,
        "performance_report": performance_report,
        "section_scores": section_scores,
        "rubric_breakdown": rubric_breakdown,
        "evidence": evidence,
        "strengths": strengths,
        "improvements": improvements,
        "narrative": llm_summary or _fallback_narrative(overall, strengths, improvements, len(eligible), len(stretch)),
        "structured_insights": structured or {
            "readiness_level": "Developing" if overall < 65 else "Interview-ready",
            "top_3_actions": improvements[:3] or ["Practice coding daily", "Complete mock interviews"],
            "skill_focus": improvements[:2],
        },
        "eligible_companies": eligible,
        "companies_unlock_with_improvement": stretch,
        "improvement_areas_for_opportunities": improvement_areas,
        "matched_jobs": eligible,
        "human_decision_note": (
            "Final hiring decisions are made by recruiters and hiring managers. "
            "This report is advisory for your career development."
        ),
    }


def _fallback_narrative(
    overall: int, strengths: List[str], improvements: List[str], eligible_count: int, stretch_count: int
) -> str:
    return (
        f"Your overall assessment score is {overall}% ({_performance_verdict(overall)}). "
        f"Strengths: {', '.join(strengths[:2]) or 'steady progress across sections'}. "
        f"Based on this performance, you currently align with screening criteria for {eligible_count} "
        f"company role(s) on the platform. "
        f"Another {stretch_count} role(s) are within reach if you address: "
        f"{', '.join(improvements[:3]) or 'coding depth, interview storytelling, and core MCQ topics'}. "
        "Use the improvement plan below before applying broadly to other employers."
    )
