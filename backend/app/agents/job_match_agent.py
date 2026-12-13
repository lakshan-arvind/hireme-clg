"""Job Match Agent (J2): how well a resume fits a job description, and how deep the resume's evidence is.

No LLM. Two parts:

1. Evidence level of each resume skill (scenario 1: "I know FastAPI" is not "I built the backend with FastAPI"):

       listed   only in a skills list
       used     named in a project or job, without saying what they built
       built    a line says what they built with it ("developed the backend using FastAPI")
       proven   built, plus a result, scale or ownership ("... serving 50k requests/day", "led")

2. The match for each job requirement group (from `jd_agent.requirement_groups`):

       exact    the skill (or a synonym) is on the resume
       related  a neighbouring skill is (scenario 2: DBMS is a foundation for vector databases): partial credit
       missing  neither

   Alternatives ("FAISS, Pinecone, or ChromaDB") count as one unit that any of them satisfies.

A low match (under LOW_MATCH of the must-have units) never blocks the test: the candidate is asked,
for each missing requirement, whether they forgot to list it or don't know it yet.
"""
from __future__ import annotations

import re
from typing import Any, Optional

from app.agents.jd_agent import _CATEGORY_OF, canonical, skills_in

LOW_MATCH = 0.5            # share of must-have units matched (exact or related) below which the match is low
RELATED_CREDIT = 0.5
LEVELS = ("listed", "used", "built", "proven")
LEVEL_LABEL = {"listed": "Listed only", "used": "Used", "built": "Built with it", "proven": "Built, with results",
               "missing": "Not on resume", "related": "Related skill"}

BUILD_VERBS = re.compile(
    r"\b(built|build|building|developed|develop|designed|design|implemented|implement|created|engineered|"
    r"architected|deployed|deploy|shipped|wrote|programmed|trained|fine-tuned|integrated|automated|migrated|"
    r"optimi[sz]ed|launched|productioni[sz]ed)\b", re.I)
RESULT_WORDS = re.compile(
    r"(\d+(\.\d+)?\s*(%|x\b|k\b|ms\b|s\b|users|requests|rps|qps|million|lakh|hours|days|accuracy|f1)|"
    r"\b(led|owned|mentored|reduced|improved|increased|cut|saved|scaled|served|production|in prod)\b)", re.I)
SKILL_LIST_LINE = re.compile(r"^\s*(technical\s+)?(skills?|technologies|tech stack|tools|languages|frameworks|"
                             r"libraries|expertise|proficient in|familiar with)\b", re.I)

# Skills that can stand in for each other: knowing one is a real head start on another.
SUBSTITUTES = [
    {"FAISS", "Pinecone", "ChromaDB", "Weaviate", "Milvus", "Qdrant", "pgvector"},
    {"TensorFlow", "PyTorch", "Keras"},
    {"LangChain", "LangGraph", "LlamaIndex"},
    {"AWS", "Azure", "Google Cloud Platform"},
    {"FastAPI", "Flask", "Django", "Express.js", "Spring Boot", "Node.js"},
    {"React", "Angular", "Vue.js", "Next.js"},
    {"PostgreSQL", "MySQL", "SQLite", "Oracle", "MongoDB", "Supabase"},
    {"Docker", "Kubernetes"},
    {"CI/CD", "Jenkins", "GitHub Actions"},
]
# Foundations (scenario 2): the right-hand skills are groundwork for the left-hand skill or category.
FOUNDATIONS = {
    "vector_databases": {"DBMS", "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Embeddings"},
    "Embeddings": {"Natural Language Processing", "Deep Learning", "Hugging Face"},
    "Retrieval-Augmented Generation": {"Embeddings", "LangChain", "LlamaIndex", "FAISS", "ChromaDB", "Pinecone"},
    "Large Language Models": {"Natural Language Processing", "Hugging Face", "OpenAI API", "Deep Learning"},
    "Generative AI": {"Large Language Models", "OpenAI API", "Hugging Face", "Deep Learning"},
    "Prompt Engineering": {"Large Language Models", "OpenAI API", "LangChain"},
    "AI Agents": {"LangChain", "LangGraph", "LlamaIndex"},
    "Deep Learning": {"PyTorch", "TensorFlow", "Keras"},
    "Natural Language Processing": {"Hugging Face", "Deep Learning"},
    "Machine Learning": {"Scikit-learn", "XGBoost", "Deep Learning", "Statistics"},
    "Scikit-learn": {"Machine Learning", "Pandas", "NumPy"},
    "REST APIs": {"FastAPI", "Flask", "Django", "Express.js", "Spring Boot", "Node.js", "GraphQL"},
    "Backend Integration": {"FastAPI", "Flask", "Django", "Express.js", "Spring Boot", "Node.js", "REST APIs"},
    "SQL": {"PostgreSQL", "MySQL", "SQLite", "Oracle", "DBMS"},
    "Docker": {"Linux", "Kubernetes"},
    "Kubernetes": {"Docker"},
    "MLOps": {"MLflow", "Docker", "CI/CD"},
    "LLM Fine-tuning": {"Hugging Face", "PyTorch", "Deep Learning"},
}


# ------------------------------------------------------------------ evidence levels
def _evidence_lines(profile: dict, text: str) -> list[tuple[str, str]]:
    """(where, line) for every resume line that can show how a skill was used."""
    out = []
    for e in profile.get("experience") or []:
        head = " ".join(x for x in (e.get("role"), e.get("company")) if x)
        for h in e.get("highlights") or []:
            out.append(("work", f"{h}"))
        if head:
            out.append(("work", head))
    for p in profile.get("projects") or []:
        out.append(("project", " ".join(filter(None, [p.get("name"), ", ".join(p.get("technologies") or []),
                                                       p.get("description")]))))
    for c in profile.get("certifications") or []:
        out.append(("certification", c))
    seen = {l for _, l in out}
    for raw in (text or "").splitlines():
        line = raw.strip(" \t•-*●▪◦")
        if len(line.split()) >= 5 and line not in seen and not SKILL_LIST_LINE.match(line) and not _is_skill_list(line):
            out.append(("text", line))
    return out


def _is_skill_list(line: str) -> bool:
    """"Python, FastAPI, SQL, DBMS" (a skills section line) says nothing about how a skill was used."""
    if BUILD_VERBS.search(line):
        return False
    named = skills_in(line)
    leftover = re.sub(r"[,;|/•·()&]+|\band\b", " ", line.lower())
    for name in named:
        leftover = leftover.replace(name.lower(), " ")
    return line.count(",") >= 2 and (len(named) >= 3 or len(leftover.split()) <= line.count(",") + 1)


def evidence_levels(profile: Optional[dict], text: str = "") -> dict[str, dict[str, Any]]:
    """{skill: {"level", "evidence", "where"}} for every skill the resume names."""
    profile = profile or {}
    named = list(dict.fromkeys([canonical(s) for s in profile.get("all_skills") or []] + skills_in(text)))
    lines = _evidence_lines(profile, text)
    out: dict[str, dict[str, Any]] = {}
    for skill in named:
        best = {"level": "listed", "evidence": "", "where": "skills"}
        for where, line in lines:
            if skill not in skills_in(line):
                continue
            built = bool(BUILD_VERBS.search(line))
            level = "proven" if built and RESULT_WORDS.search(line) else ("built" if built else "used")
            if LEVELS.index(level) > LEVELS.index(best["level"]) or not best["evidence"]:
                if LEVELS.index(level) >= LEVELS.index(best["level"]):
                    best = {"level": level, "evidence": " ".join(line.split())[:220], "where": where}
        out[skill] = best
    return out


# ------------------------------------------------------------------ matching
def _units(group: dict, alternatives: list[list[str]]) -> list[list[str]]:
    """The group's requirements: an any-of group is one unit; inside a group, alternatives collapse to one."""
    skills = group["skills"]
    if group.get("any_of"):
        return [skills]
    units, used = [], set()
    for alt in alternatives:
        if len(alt) >= 2 and set(alt) <= set(skills):
            units.append(alt)
            used |= set(alt)
    units += [[s] for s in skills if s not in used]
    return units


def _related(unit: list[str], have: set[str], group_id: str) -> Optional[str]:
    """A resume skill that stands in for this unit, or is groundwork for it (None when there is none)."""
    for skill in unit:
        pool = set().union(*[g for g in SUBSTITUTES if skill in g]) - set(unit)
        pool |= FOUNDATIONS.get(skill, set()) | FOUNDATIONS.get(_CATEGORY_OF.get(skill) or group_id, set())
        hit = sorted(h for h in have if h in pool and h not in unit)
        if hit:
            return hit[0]
    return None


def _years(profile: dict) -> float:
    return round(float(profile.get("total_experience_years") or 0)
                 + float(profile.get("internship_experience_months") or 0) / 24, 1)  # internships count half


EDU_RANK = {"diploma": 1, "bachelor": 2, "master": 3, "doctor": 4, "phd": 4}


def _edu_rank(text: str) -> int:
    low = (text or "").lower()
    return max([r for k, r in EDU_RANK.items() if k in low] or [0])


def match(jd: dict, groups: list[dict], profile: Optional[dict], text: str = "",
          declared: Optional[list] = None) -> dict[str, Any]:
    """The full match report for one application. `declared`: skills the candidate said they forgot to list."""
    profile = profile or {}
    levels = evidence_levels(profile, text)
    for s in declared or []:
        levels.setdefault(canonical(s), {"level": "listed", "evidence": "Declared during the application",
                                         "where": "declared"})
    have = set(levels)
    alternatives = (jd or {}).get("alternatives") or []
    out_groups, missing, must_units, must_hit, must_credit = [], [], 0, 0, 0.0
    for g in groups:
        units = _units(g, alternatives)
        rows, credit = [], 0.0
        for unit in units:
            exact = next((s for s in unit if s in have), None)
            if exact:
                row = {"requirement": " / ".join(unit), "status": "exact", "skill": exact, **levels[exact]}
                credit += 1
            else:
                via = _related(unit, have, g["id"])
                row = {"requirement": " / ".join(unit), "status": "related" if via else "missing",
                       "skill": unit[0], "via": via or "", "level": "related" if via else "missing",
                       "evidence": f"Related: {via}" if via else "", "where": ""}
                credit += RELATED_CREDIT if via else 0
                if not via and g["must"]:
                    missing.append(" / ".join(unit))
            rows.append(row)
        coverage = credit / len(units) if units else 0
        has_exact = any(r["status"] == "exact" for r in rows)
        if not has_exact:
            status = "related" if any(r["status"] == "related" for r in rows) else "missing"
        else:
            status = "met" if coverage >= 0.75 else "partial"
        out_groups.append({**g, "units": rows, "coverage": round(coverage * 100), "status": status})
        if g["must"]:
            must_units += len(units)
            must_hit += sum(1 for r in rows if r["status"] != "missing")
            must_credit += credit

    exp = (jd or {}).get("experience_required") or {}
    need = exp.get("minimum_years")
    years = _years(profile)
    experience = {"required": (f"{need}-{exp.get('maximum_years')} years" if need is not None and exp.get("maximum_years")
                               is not None else (f"{need}+ years" if need is not None else "Not specified")),
                  "candidate_years": years, "met": need is None or years >= float(need)}
    qual = (jd or {}).get("qualifications") or {}
    need_edu = qual.get("minimum_education") or ""
    edu = profile.get("highest_education") or ""
    education = {"required": need_edu or "Not specified", "candidate": edu or "Not found on resume",
                 "met": not need_edu or (_edu_rank(edu) >= _edu_rank(need_edu) > 0) or not _edu_rank(need_edu)}

    # Related skills count half here too: 10 required, 3 on the resume is a low match.
    must_ratio = must_credit / must_units if must_units else 1.0
    pref = [g for g in out_groups if not g["must"]]
    pref_cov = sum(g["coverage"] for g in pref) / (100 * len(pref)) if pref else 1.0
    score = round(100 * (0.7 * (must_credit / must_units if must_units else 1) + 0.1 * pref_cov
                         + 0.1 * (1 if experience["met"] else min(1, years / float(need or 1)))
                         + 0.1 * (1 if education["met"] else 0)))
    depth = {lvl: sorted(s for s, v in levels.items() if v["level"] == lvl) for lvl in LEVELS}
    verdict = ("Strong match" if score >= 75 else "Good match" if score >= 60 else
               "Partial match" if score >= 40 else "Low match")
    return {
        "score": score,
        "verdict": verdict,
        "low_match": must_ratio < LOW_MATCH,
        "must_units": must_units,
        "must_matched": must_hit,
        "groups": out_groups,
        "missing": missing,
        "experience": experience,
        "education": education,
        "skills": levels,
        "depth": depth,
        # The older flat fields, so existing screens keep working.
        "match_percentage": score,
        "match_verdict": verdict,
        "matched_skills": sorted({r["skill"] for g in out_groups for r in g["units"] if r["status"] == "exact"}),
        "related_skills": sorted({f"{r['skill']} (via {r['via']})" for g in out_groups for r in g["units"]
                                  if r["status"] == "related"}),
        "missing_skills": missing,
        "resume_skills": sorted(levels),
    }


def plan_focus(m: dict, size: int = 10) -> dict[str, Any]:
    """J3: which skills the quiz asks about, 60% from the job description and 40% from the resume.

    Job side: one representative skill per must-have group, round robin, the candidate's own skill
    in the group first (to test its depth), else the group's first skill (tested at entry level).
    Resume side: claims that matter for the job but are only listed or used (verify them), then the
    candidate's strongest other skills. A skill on both sides counts on the job side.
    Difficulty follows the evidence level: listed, related or missing -> easy; used -> medium;
    built or proven -> hard.
    """
    jd_n = max(1, round(size * 0.6))
    rs_n = size - jd_n
    diff = {"listed": "easy", "missing": "easy", "related": "easy", "used": "medium", "built": "hard", "proven": "hard"}
    levels = m.get("skills") or {}
    must = [g for g in m.get("groups") or [] if g.get("must")]
    queues = []
    for g in must:
        rows = sorted(g["units"], key=lambda r: (r["status"] != "exact", -LEVELS.index(r["level"])
                                                 if r["level"] in LEVELS else 0))
        queues.append([(r["skill"], r["level"]) for r in rows])
    slots: dict[str, dict] = {}
    i = 0
    while sum(s["count"] for s in slots.values() if s["side"] == "job") < jd_n and any(queues):
        q = queues[i % len(queues)]
        if q:
            skill, level = q.pop(0)
            s = slots.setdefault(skill, {"skill": skill, "difficulty": diff.get(level, "medium"), "count": 0,
                                         "side": "job", "level": level})
            s["count"] += 1
        i += 1
    job_skills = {s.lower() for g in m.get("groups") or [] for r in g["units"] for s in r["requirement"].split(" / ")}
    verify = [s for s, v in levels.items() if s.lower() in job_skills and s not in slots and v["level"] in ("listed", "used")]
    strong = sorted((s for s, v in levels.items() if s not in slots and s not in verify),
                    key=lambda s: -LEVELS.index(levels[s]["level"]))
    for skill in (verify + strong):
        if sum(s["count"] for s in slots.values() if s["side"] == "resume") >= rs_n:
            break
        slots[skill] = {"skill": skill, "difficulty": diff.get(levels[skill]["level"], "medium"), "count": 1,
                        "side": "resume", "level": levels[skill]["level"]}
    # A short resume: the job side takes the remaining questions.
    left = size - sum(s["count"] for s in slots.values())
    job_slots = [s for s in slots.values() if s["side"] == "job"] or list(slots.values())
    for k in range(left):
        if job_slots:
            job_slots[k % len(job_slots)]["count"] += 1
    ordered = sorted(slots.values(), key=lambda s: s["side"] != "job")
    return {"slots": ordered,
            "focus": [{"skill": s["skill"], "level": {"easy": "Beginner", "medium": "Intermediate", "hard": "Advanced"}
                       [s["difficulty"]], "side": s["side"]} for s in ordered],
            "split": {"job": sum(s["count"] for s in ordered if s["side"] == "job"),
                      "resume": sum(s["count"] for s in ordered if s["side"] == "resume")}}
