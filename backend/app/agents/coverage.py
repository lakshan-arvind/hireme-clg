"""Requirement coverage for the practice interview (P1). No LLM.

A real interviewer has a list of things to find out and keeps asking until each one has an answer.
This module keeps that list for one interview:

    background      a project or experience, and the candidate's own part in it
    skill:<name>    depth on each of the role's top skills (up to MAX_SKILLS, from the resume)
    problem_solving how they work through a hard problem or a bug
    teamwork        a setback, conflict or teamwork moment (situation, action, result)
    motivation      why this role, and their goals (always the last question)

Each answer adds evidence ("some" or "strong") with the candidate's own words. The next topic is the
first requirement with no evidence, so the interview fills its gaps instead of following a script.
The report shows every requirement, and the ones never reached say "not enough evidence" rather than
counting as a low score.
"""
from __future__ import annotations

from typing import Any, Optional

MAX_SKILLS = 3
LEVELS = {"none": 0, "some": 1, "strong": 2}
QUOTE_CHARS = 220

CORE = {
    "background": {"label": "Experience and own contribution", "stage": "background",
                   "goal": "a project or experience they are proud of, and exactly what they did in it"},
    "problem_solving": {"label": "Problem solving", "stage": "technical",
                        "goal": "how they worked through a hard problem or bug: steps, trade-offs, what they would change"},
    "teamwork": {"label": "Teamwork and setbacks", "stage": "behavioral",
                 "goal": "a setback, conflict or teamwork moment: the situation, what they did, the result"},
    "motivation": {"label": "Motivation and goals", "stage": "closing",
                   "goal": "why this role interests them, and where they want to grow in the next two years"},
}


def _skill_goal(skill: str) -> str:
    return f"depth on {skill}: how and why they used it, a trade-off or a problem they solved with it"


def build(profile: Optional[dict], focus: Optional[list], skills: Optional[list]) -> list[dict]:
    """The requirements for one interview, in the order they are asked."""
    profile = profile or {}
    focus = [f for f in focus or [] if f.get("skill")]
    on_resume = [f for f in focus if f.get("source") != "interest"]
    picked: list[dict] = []
    for f in on_resume + [f for f in focus if f not in on_resume]:
        if len(picked) < MAX_SKILLS and f["skill"].lower() not in {p["skill"].lower() for p in picked}:
            picked.append(f)
    for s in skills or []:
        if len(picked) < MAX_SKILLS and s and s.lower() not in {p["skill"].lower() for p in picked}:
            picked.append({"skill": s})

    projects = [p for p in profile.get("projects") or [] if p.get("name")]
    jobs = [j for j in profile.get("experience") or [] if j.get("role") or j.get("company")]

    def req(rid: str, label: str, stage: str, goal: str, resume: str = "") -> dict:
        return {"id": rid, "label": label, "stage": stage, "goal": goal, "resume": resume,
                "level": "none", "quotes": [], "scores": [], "asked": False}

    reqs = []
    background_hint = ""
    if projects:
        p = projects[0]
        tech = ", ".join((p.get("technologies") or [])[:4])
        background_hint = f"Project: {p['name']}" + (f" ({tech})" if tech else "")
    elif jobs:
        background_hint = f"Work: {jobs[0].get('role', '')} at {jobs[0].get('company', '')}".strip()
    reqs.append(req("background", **CORE["background"], resume=background_hint))
    for f in picked:
        evidence = (f.get("evidence") or [""])[0]
        if evidence.startswith("Listed in the skills section"):
            evidence = ""
        reqs.append(req(f"skill:{f['skill']}", f["skill"], "technical", _skill_goal(f["skill"]),
                        resume=f"{f['skill']}" + (f" - {evidence}" if evidence else "")))
    reqs.append(req("problem_solving", **CORE["problem_solving"]))
    team_hint = f"Work: {jobs[0].get('role', '')} at {jobs[0].get('company', '')}".strip() if jobs else ""
    reqs.append(req("teamwork", **CORE["teamwork"], resume=team_hint))
    reqs.append(req("motivation", **CORE["motivation"]))
    return reqs


JOB_GROUPS = 4          # must-have groups asked about in a job interview (the biggest gaps first)
CLAIMS = 2              # resume claims checked


def build_job(match: dict, jd: Optional[dict], profile: Optional[dict], *, hiring_need: str = "",
              company: str = "") -> list[dict]:
    """J4: requirements for a job interview, about 60% from the job description and 40% from the resume.

    Job side: the employer's specific hiring need first, then the must-have groups (gaps and shallow
    evidence first, at a fair level when the resume doesn't show them), end-to-end delivery when the job
    asks for it, and teamwork when the responsibilities mention collaboration.
    Resume side: the candidate's own project or experience, and their strongest claims that matter for
    the job, each checked ("what exactly did you do, and what was the result?").
    The order interleaves the two sides, so both are covered even if the interview ends early.
    """
    profile = profile or {}
    jd = jd or {}

    def req(rid: str, label: str, stage: str, goal: str, resume: str = "", side: str = "job") -> dict:
        return {"id": rid, "label": label, "stage": stage, "goal": goal, "resume": resume, "side": side,
                "level": "none", "quotes": [], "scores": [], "asked": False}

    job: list[dict] = []
    if hiring_need.strip():
        job.append(req("need", "The employer's priority", "technical",
                       f"the employer's specific need for this hire: {hiring_need.strip()[:300]}. Ask whether and how "
                       "they have done this, with a concrete example"))
    order = {"missing": 0, "related": 1, "partial": 2, "met": 3}
    groups = sorted((g for g in match.get("groups") or [] if g.get("must")), key=lambda g: order.get(g.get("status"), 2))
    for g in groups[:JOB_GROUPS]:
        units = g.get("units") or []
        mine = [u for u in units if u.get("status") == "exact"]
        names = ", ".join(u["requirement"] for u in units[:5])
        if mine:
            best = max(mine, key=lambda u: ("listed", "used", "built", "proven").index(u.get("level", "listed"))
                       if u.get("level") in ("listed", "used", "built", "proven") else 0)
            goal = (f"hands-on depth in {g['label']} ({names}): what they built with {best['skill']}, a decision or "
                    "trade-off they made, and how they would apply it in this role")
            hint = f"{best['skill']} - {best.get('evidence') or 'listed on the resume'}"
        else:
            via = next((u.get("via") for u in units if u.get("via")), "")
            goal = (f"how they would approach {g['label']} work ({names})"
                    + (f", building on their background in {via}" if via else "")
                    + "; check the fundamentals fairly, since the resume doesn't show it")
            hint = f"Not on the resume{f'; related: {via}' if via else ''}"
        job.append(req(f"job:{g['id']}", g["label"], "technical", goal, hint))
    delivery = next((e for e in jd.get("experience_requirements") or []
                     if any(w in e.lower() for w in ("end-to-end", "deploy", "production"))), "")
    if delivery:
        job.append(req("delivery", "End-to-end delivery", "technical",
                       f"the job asks for: {delivery[:200]} Ask for an application they took end to end: their part, "
                       "the stack, how it was deployed, what happened in production"))
    if any("collaborat" in r.lower() or "team" in r.lower() for r in jd.get("responsibilities") or []):
        job.append(req("teamwork", CORE["teamwork"]["label"], "behavioral", CORE["teamwork"]["goal"]))

    resume: list[dict] = []
    projects = [p for p in profile.get("projects") or [] if p.get("name")]
    jobs = [j for j in profile.get("experience") or [] if j.get("role") or j.get("company")]
    hint = ""
    if jobs:
        hint = f"Work: {jobs[0].get('role') or ''} at {jobs[0].get('company') or ''}".strip()
    elif projects:
        tech = ", ".join((projects[0].get("technologies") or [])[:4])
        hint = f"Project: {projects[0]['name']}" + (f" ({tech})" if tech else "")
    resume.append(req("background", CORE["background"]["label"], "background", CORE["background"]["goal"], hint,
                      side="resume"))
    skills = match.get("skills") or {}
    rank = {"proven": 0, "built": 1, "used": 2, "listed": 3}
    job_skills = {u["skill"] for g in match.get("groups") or [] for u in g.get("units") or [] if u.get("status") == "exact"}
    claimed = sorted((s for s, v in skills.items() if v.get("evidence") and v.get("level") in ("built", "proven", "used")),
                     key=lambda s: (s not in job_skills, rank.get(skills[s]["level"], 4)))
    for s in claimed[:CLAIMS]:
        ev = skills[s]["evidence"]
        resume.append(req(f"claim:{s}", f"Resume claim: {s}", "technical",
                          f"verify the resume line \"{ev[:160]}\": exactly what they did themselves with {s}, how, and "
                          "the result; a claim without specifics is weak evidence", f"{s} - {ev[:160]}", side="resume"))
    if len(resume) < 3:
        resume.append(req("problem_solving", CORE["problem_solving"]["label"], "technical", CORE["problem_solving"]["goal"],
                          side="resume"))

    # Interleave 3 job : 2 resume, so the 60/40 balance holds however long the interview runs.
    ordered: list[dict] = []
    j = r = 0
    while j < len(job) or r < len(resume):
        for _ in range(3):
            if j < len(job):
                ordered.append(job[j])
                j += 1
        for _ in range(2):
            if r < len(resume):
                ordered.append(resume[r])
                r += 1
    motivation = req("motivation", CORE["motivation"]["label"], "closing",
                     f"why this role{' at ' + company if company else ''} interests them, and where they want to grow")
    return ordered + [motivation]


def find(reqs: list[dict], rid: Optional[str]) -> Optional[dict]:
    rid = (rid or "").lower()
    return next((r for r in reqs if r["id"].lower() == rid), None)


def open_count(reqs: list[dict]) -> int:
    """Requirements still without evidence (motivation included while it hasn't been asked)."""
    return sum(1 for r in reqs if r["level"] == "none" and not (r["id"] == "motivation" and r["asked"]))


def next_target(reqs: list[dict], *, exclude: Optional[str] = None, turns_left: int = 99,
                skip: Optional[str] = None) -> Optional[dict]:
    """The next topic: the first requirement with no evidence, motivation last.

    When only one turn is left, or nothing else is open, it is motivation. None when motivation
    has already been asked (the interview is over).
    """
    motivation = find(reqs, "motivation")
    motivation_done = motivation["asked"] or motivation["level"] != "none"  # answered earlier, unprompted
    if turns_left <= 1:
        return None if motivation_done else motivation
    for r in reqs:
        if r["id"] in (exclude, skip, "motivation") or r["level"] != "none":
            continue
        if r["asked"] and r["scores"]:
            continue  # asked and answered without evidence: don't ask the same thing twice
        return r
    if skip == "motivation":
        return None
    return None if motivation_done else motivation


def add_evidence(reqs: list[dict], evidence: dict[str, str], *, quote: str, score: Optional[int]) -> None:
    """Raise each named requirement's level (never lower it) and keep the candidate's words."""
    quote = " ".join((quote or "").split())[:QUOTE_CHARS]
    for rid, level in (evidence or {}).items():
        r = find(reqs, rid)
        if not r or level not in ("some", "strong"):
            continue
        if LEVELS[level] > LEVELS[r["level"]]:
            r["level"] = level
        if quote and quote not in r["quotes"]:
            r["quotes"] = (r["quotes"] + [quote])[-2:]
        if score is not None:
            r["scores"].append(score)


def mentions_skill(rid: str, answer: str, digest: dict[str, Any]) -> bool:
    """A skill requirement only gets evidence from an answer that talks about that skill."""
    if not rid.lower().startswith(("skill:", "claim:")):
        return True
    skill = rid.split(":", 1)[1].strip().lower()
    return skill in (answer or "").lower() or skill in {t.lower() for t in digest.get("tech", [])}


def rule_evidence(req: Optional[dict], digest: dict[str, Any], answer: str = "") -> dict[str, str]:
    """Evidence when the LLM can't judge: from the Answer Agent's digest of the answer."""
    if not req or digest.get("intent") in ("skip", "dont_know") or digest.get("words", 0) < 15:
        return {}
    rel = digest.get("relevance")
    if rel is not None and rel < 0.45:
        return {}
    # The answer to a skill question counts for that skill (e.g. indexes and EXPLAIN for SQL).
    out = {req["id"]: "some"}
    specific = bool(digest.get("numbers")) + (len(digest.get("star", "")) >= 2) + (digest.get("ownership") == "I")
    if specific >= 2:
        out[req["id"]] = "strong"
    for tech in digest.get("tech", []):
        out.setdefault(f"skill:{tech}", "some")
    return out


def summary(reqs: list[dict]) -> list[dict]:
    """For the report: each requirement, how well it was covered, a quote and a score."""
    out = []
    for r in reqs:
        scores = r.get("scores") or []
        out.append({
            "id": r["id"],
            "label": r["label"],
            "level": r["level"],
            "status": {"strong": "Clear evidence", "some": "Some evidence", "none": "Not enough evidence"}[r["level"]],
            "score": round(sum(scores) / len(scores)) if scores and r["level"] != "none" else None,
            "quote": (r.get("quotes") or [""])[-1],
            **({"side": r["side"]} if r.get("side") else {}),
        })
    return out
