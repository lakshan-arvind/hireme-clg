"""Report Agent: the performance report from real results, one LLM call for the summary.

Before (baseline) the report cost two calls: a 900-token free-text narrative and a JSON call for
readiness and actions. Now everything specific is computed by rules from the test results
(per-skill quiz results, hidden tests passed, interview feedback), and one short call turns those
facts into a 3-4 sentence summary. If the LLM is unavailable, a rule-written summary is used.
"""
from __future__ import annotations

from typing import Any, Optional

SUMMARY_MAX_TOKENS = 200

SYSTEM_PROMPT = (
    "You write the summary paragraph of a student's skill assessment report. Use only the facts "
    "given; never invent skills, scores, companies or numbers. 3-4 sentences, second person, "
    "encouraging but honest: overall result, the clearest strength, the most important gap and what "
    "to do next. Reply with JSON only: {\"summary\": \"...\"}"
)


def skill_results(mcq_details: list) -> list[dict]:
    """Quiz results per skill, weakest first: [{skill, correct, total, percent, difficulty}]."""
    per: dict[str, dict] = {}
    for d in mcq_details or []:
        skill = d.get("skill") or "General"
        row = per.setdefault(skill, {"skill": skill, "correct": 0, "total": 0, "difficulty": d.get("difficulty", "")})
        row["total"] += 1
        row["correct"] += 1 if d.get("correct") else 0
    rows = [{**r, "percent": round(100 * r["correct"] / r["total"])} for r in per.values()]
    return sorted(rows, key=lambda r: (r["percent"], r["skill"]))


def _coding_lines(coding_details: list) -> tuple[list[str], list[str]]:
    good, bad = [], []
    for d in coding_details or []:
        name = d.get("title") or d.get("id", "Coding task")
        passed = d.get("hidden_tests_passed", "")
        if d.get("score", 0) >= 100:
            good.append(f"Solved {name}: all hidden tests passed ({passed})")
        elif d.get("score", 0) > 0:
            bad.append(f"Finish {name}: {passed} hidden tests passed, handle the remaining cases")
        else:
            bad.append(f"Retry {name}: no hidden tests passed yet")
    return good, bad


def _interview_lines(interview_details: list) -> tuple[list[str], list[str]]:
    good, bad = [], []
    ranked = sorted((d for d in interview_details or [] if d.get("score") is not None), key=lambda d: d["score"])
    for d in reversed(ranked):
        for s in d.get("strengths") or []:
            if s and len(good) < 2:
                good.append(f"Interview ({d.get('stage_label') or d.get('stage', '')}): {s}")
    for d in ranked:
        for s in d.get("improvements") or []:
            if s and len(bad) < 2:
                bad.append(f"Interview ({d.get('stage_label') or d.get('stage', '')}): {s}")
    return good, bad


def readiness(overall: int, section_scores: dict) -> str:
    weakest = min(section_scores, key=lambda k: section_scores[k]) if section_scores else None
    label = {"mcq": "quiz", "coding": "coding", "interview": "interview"}.get(weakest, weakest)
    if overall >= 80:
        return "Interview-ready"
    if overall >= 65:
        return f"Nearly ready: lift your {label} score"
    return f"Developing: start with {label}"


def build_insights(section_scores: dict, section_details: dict, overall: int) -> dict[str, Any]:
    """Specific strengths, improvements and next actions from the actual answers. No LLM."""
    skills = skill_results(section_details.get("mcq", []))
    strengths, improvements = [], []
    for r in reversed(skills):
        if r["percent"] == 100 and len(strengths) < 2:
            strengths.append(f"{r['skill']}: {r['correct']}/{r['total']} quiz questions correct")
    weak_skills = [r for r in skills if r["percent"] < 50]
    for r in weak_skills[:2]:
        improvements.append(f"Review {r['skill']}: {r['correct']}/{r['total']} quiz questions correct")

    c_good, c_bad = _coding_lines(section_details.get("coding", []))
    i_good, i_bad = _interview_lines(section_details.get("interview", []))
    strengths += c_good + i_good
    improvements += c_bad + i_bad

    actions = []
    if weak_skills:
        actions.append(f"Revise {', '.join(r['skill'] for r in weak_skills[:2])} and retake the quiz")
    if c_bad:
        actions.append("Practise 2-3 coding problems a week, testing edge cases before submitting")
    if section_scores.get("interview", 100) < 70:
        actions.append("Answer interview questions with a concrete example, your own role and the result")
    if not actions:
        actions.append("Apply to the roles you're eligible for and keep practising harder problems")
    return {
        "skill_results": skills,
        "strengths": strengths[:5],
        "improvements": improvements[:5],
        "structured_insights": {
            "readiness_level": readiness(overall, section_scores),
            "top_3_actions": actions[:3],
            "skill_focus": [r["skill"] for r in weak_skills[:3]],
        },
    }


def _validate(result: dict) -> bool:
    summary = result.get("summary")
    return isinstance(summary, str) and 80 <= len(summary.strip()) <= 1200


async def write_summary(*, overall: int, section_scores: dict, insights: dict,
                        eligible_count: int, stretch_count: int) -> Optional[str]:
    """One LLM call: facts in, a short summary out. None when the LLM is unavailable."""
    from app.services.llm_service import call_llm_structured

    facts = [
        f"Overall {overall}% (quiz {section_scores.get('mcq', 0)}%, coding {section_scores.get('coding', 0)}%, "
        f"interview {section_scores.get('interview', 0)}%). Readiness: {insights['structured_insights']['readiness_level']}.",
        "Strengths: " + ("; ".join(insights["strengths"][:3]) or "none stood out"),
        "Gaps: " + ("; ".join(insights["improvements"][:3]) or "no major gaps"),
        f"Eligible for {eligible_count} roles on the platform now; {stretch_count} more after improving.",
    ]
    result = await call_llm_structured(purpose="report.summary", system=SYSTEM_PROMPT, user="\n".join(facts),
                                       max_tokens=SUMMARY_MAX_TOKENS, temperature=0.4, validate=_validate)
    return result["summary"].strip() if result else None


def fallback_summary(overall: int, insights: dict, eligible_count: int, stretch_count: int) -> str:
    strengths, gaps = insights["strengths"], insights["improvements"]
    actions = insights["structured_insights"]["top_3_actions"]
    return (
        f"You scored {overall}% overall ({insights['structured_insights']['readiness_level']}). "
        + (f"Your clearest strength: {strengths[0]}. " if strengths else "")
        + (f"The most important gap: {gaps[0]}. " if gaps else "")
        + f"You currently match {eligible_count} role(s), and {stretch_count} more are within reach. "
        + f"Next step: {actions[0]}."
    )
