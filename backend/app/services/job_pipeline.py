"""Job pipeline (J5): hiring stages that move on their own, the reasons behind them, and company insights.

Stages, in order (the Kanban columns):

    Visited      the candidate clicked Apply and started the application
    Attended     the candidate started the assessment (result pending)
    Screening    passed the pass mark, but a person should check first (malpractice warnings, identity flag,
                 a borderline score or a low resume match)
    Shortlisted  passed with no flags
    Failed       below the pass mark, or the test was ended by proctoring
    Interview, Selected, Rejected   moved by the company

Older records used Applied / Assessment Passed / Not Shortlisted / Placed; `normalize` maps them.
"""
from __future__ import annotations

from typing import Any, Optional

STAGES = ["Visited", "Attended", "Screening", "Shortlisted", "Failed", "Interview", "Selected", "Rejected"]
AUTO_STAGES = {"Visited", "Attended", "Screening", "Shortlisted", "Failed"}
BORDERLINE = 5          # points above the pass mark that still go to Screening
STAGE_HELP = {
    "Visited": "Started the application",
    "Attended": "Taking or took the assessment",
    "Screening": "Passed, needs a person to check",
    "Shortlisted": "Passed with no flags",
    "Failed": "Below the pass mark or ended early",
    "Interview": "Invited to interview",
    "Selected": "Offer made",
    "Rejected": "Not moving forward",
}


def normalize(doc: dict) -> str:
    stage = doc.get("stage") or "Visited"
    if stage in STAGES:
        return stage
    if stage in ("Draft", "Applied"):
        return "Attended" if doc.get("assessment") else "Visited"
    if stage == "Assessment Passed":
        return "Shortlisted"
    if stage == "Not Shortlisted":
        return "Failed"
    if stage == "Placed":
        return "Selected"
    return "Visited"


def flags(report: dict, match: Optional[dict], threshold: int) -> list[str]:
    """Reasons a passing candidate goes to Screening rather than straight to Shortlisted."""
    out = []
    integrity = report.get("integrity") or {}
    if integrity.get("flagged_for_review"):
        out.append("Proctoring flagged events for review: " + "; ".join((integrity.get("reasons") or [])[:3]))
    identity = integrity.get("identity") or {}
    if identity.get("mismatches"):
        out.append(f"Face did not match the start of the test ({identity['mismatches']}x)")
    if report.get("overall_score", 0) < threshold + BORDERLINE:
        out.append(f"Borderline score ({report.get('overall_score', 0)}%, pass mark {threshold}%)")
    if match and match.get("low_match"):
        out.append(f"Low resume match ({match.get('score', 0)}%): passed the test on skills the resume doesn't show")
    return out


def decide(report: dict, match: Optional[dict], threshold: int) -> tuple[str, list[str]]:
    """The automatic stage after the assessment, with the reasons."""
    if report.get("terminated"):
        return "Failed", [f"Assessment ended early: {(report.get('termination') or {}).get('reason', '')}".strip()]
    if not report.get("eligible"):
        return "Failed", [not_shortlisted_reason(report, match, threshold)]
    f = flags(report, match, threshold)
    return ("Screening", f) if f else ("Shortlisted", ["Passed the pass mark with no flags"])


def not_shortlisted_reason(report: dict, match: Optional[dict], threshold: int) -> str:
    """Plain words for the company and the candidate: why the candidate was not shortlisted."""
    if report.get("terminated"):
        t = report.get("termination") or {}
        return f"The assessment was ended by proctoring during the {t.get('step') or 'test'}: {t.get('reason', '')}"
    parts = [f"Overall {report.get('overall_score', 0)}% (pass mark {threshold}%)"]
    sections = report.get("section_scores") or {}
    weak = sorted(((k, v) for k, v in sections.items() if isinstance(v, (int, float))), key=lambda kv: kv[1])[:2]
    if weak:
        names = {"mcq": "quiz", "coding": "coding", "interview": "interview"}
        parts.append("weakest rounds: " + ", ".join(f"{names.get(k, k)} {v}%" for k, v in weak))
    skills = sorted((s for s in report.get("skill_results") or [] if s.get("total")), key=lambda s: s.get("percent", 0))
    if skills and skills[0].get("percent", 100) < 50:
        parts.append("weakest skills: " + ", ".join(f"{s['skill']} {s['percent']}%" for s in skills[:3]
                                                    if s.get("percent", 100) < 50))
    events = [e for e in (report.get("integrity") or {}).get("timeline") or [] if e.get("action") in ("warn", "terminate")]
    if events:
        parts.append(f"{len(events)} proctoring warning{'s' if len(events) != 1 else ''}")
    if match and match.get("missing"):
        parts.append("missing from the resume: " + ", ".join(match["missing"][:4]))
    return "; ".join(parts) + "."


# ------------------------------------------------------------------ claims vs performance
def claims(report: dict, match: Optional[dict]) -> list[dict]:
    """Resume claims checked against the test: supported, not supported, or stronger than the resume shows."""
    if not match:
        return []
    perf: dict[str, list[float]] = {}
    for s in report.get("skill_results") or []:
        if s.get("total"):
            perf.setdefault(s["skill"], []).append(s.get("percent", 0))
    for c in (report.get("details") or {}).get("coding") or []:
        skill = c.get("skill")
        if skill and c.get("score") is not None:
            perf.setdefault(skill, []).append(c["score"])
    out = []
    levels = match.get("skills") or {}
    for g in match.get("groups") or []:
        for r in g.get("units") or []:
            skill = r.get("skill")
            if skill not in perf:
                continue
            score = round(sum(perf[skill]) / len(perf[skill]))
            level = r.get("level") if r.get("status") == "exact" else r.get("status")
            if level in ("built", "proven"):
                verdict = "supported" if score >= 60 else "not_supported" if score < 50 else "partly"
            elif level in ("listed", "used"):
                verdict = "stronger" if score >= 75 else "supported" if score >= 50 else "not_supported"
            else:  # missing or related on the resume
                verdict = "stronger" if score >= 60 else "as_expected"
            out.append({"skill": skill, "resume": level, "evidence": (levels.get(skill) or {}).get("evidence", ""),
                        "test_score": score, "verdict": verdict, "requirement": g.get("label", "")})
    seen, unique = set(), []
    for c in out:
        if c["skill"] not in seen:
            seen.add(c["skill"])
            unique.append(c)
    return unique


VERDICT_TEXT = {
    "supported": "Claim supported by the test",
    "partly": "Claim partly supported",
    "not_supported": "Claim not supported by the test",
    "stronger": "Stronger than the resume shows",
    "as_expected": "Not on the resume; tested at entry level",
}


# ------------------------------------------------------------------ company insights
def job_insights(job: dict, apps: list[dict], threshold: int) -> dict[str, Any]:
    """Counts per stage and suggestions for one posting. Numbers are computed; nothing is invented."""
    counts = {s: 0 for s in STAGES}
    strong = attended_strong = 0
    missing_tally: dict[str, int] = {}
    for a in apps:
        counts[normalize(a)] += 1
        m = a.get("resume_analysis") or {}
        if (m.get("score") or m.get("match_percentage") or 0) >= 60:
            strong += 1
            if a.get("assessment_completed"):
                attended_strong += 1
        for req in m.get("missing") or []:
            missing_tally[req] = missing_tally.get(req, 0) + 1
    total = len(apps)
    passed = counts["Shortlisted"] + counts["Screening"] + counts["Interview"] + counts["Selected"]
    suggestions = []
    if total:
        for req, n in sorted(missing_tally.items(), key=lambda kv: -kv[1])[:2]:
            have = total - n
            if n / total >= 0.7 and total >= 3:
                suggestions.append(f"Only {have} of {total} applicants show {req}. Consider moving it to preferred, "
                                   "or expect fewer matches.")
        waiting = strong - attended_strong
        if waiting > 0:
            suggestions.append(f"{waiting} strong resume match{'es' if waiting != 1 else ''} "
                               f"{'have' if waiting != 1 else 'has'} not taken the assessment yet.")
        if counts["Screening"]:
            suggestions.append(f"{counts['Screening']} candidate{'s' if counts['Screening'] != 1 else ''} passed but "
                               "need a person to check (open them in Screening).")
        best = max((a for a in apps if a.get("assessment_completed") and a.get("eligible")),
                   key=lambda a: (a.get("performance_report") or {}).get("overall_score", 0), default=None)
        if best:
            name = (best.get("profile") or {}).get("name", "A candidate")
            score = (best.get("performance_report") or {}).get("overall_score", 0)
            suggestions.append(f"Top candidate so far: {name} ({score}%).")
        if counts["Failed"] and not passed and counts["Failed"] >= 3:
            suggestions.append(f"No one has passed yet ({counts['Failed']} below the {threshold}% pass mark). "
                               "The requirements may be stricter than the applicant pool.")
    headline = (f"{total} applicant{'s' if total != 1 else ''} · {strong} strong resume match"
                f"{'es' if strong != 1 else ''} · {total - counts['Visited']} attended · "
                f"{counts['Shortlisted']} shortlisted · {counts['Screening']} in screening")
    return {"job_id": str(job.get("_id", job.get("id", ""))), "title": job.get("title", ""), "counts": counts,
            "total": total, "strong_matches": strong, "headline": headline, "suggestions": suggestions}
