"""Resume Context Agent: turns the Resume Agent's JSON into small, focused context for the test rounds.

- select_focus_skills(): which skills the quiz, coding and interview should target, ranked by how
  relevant each is to the student's interests and how strong the resume evidence is.
- evidence_for(): 1-3 short lines about one skill, ready to drop into an LLM prompt instead of the
  whole resume.

No LLM: relevance uses a fixed interest->category map plus local BGE embeddings (0 tokens), so
interests the student types in themselves still match sensibly.
"""
from __future__ import annotations

import logging
from typing import Any

from app.agents.resume_agent import CATEGORY_LABELS, _contains_any, skill_evidence

logger = logging.getLogger(__name__)

FOCUS_LIMIT = 6
# bge-small cosines bunch together (~0.55-0.80), so a raw cut-off is unreliable. A skill counts as
# matching when it is closer to the chosen interest than to the average of other career areas.
RELEVANT_MARGIN = 0.03
FULL_MARGIN = 0.10       # margin treated as a perfect match
GENERIC_CATEGORIES = {"tools", "core_computer_science", "other"}
REFERENCE_AREAS = [
    "Artificial Intelligence / ML", "Full-Stack Web Development", "Cloud & DevOps",
    "Data Science & Analytics", "Cybersecurity", "Mobile Development", "Product Management",
]
LEVEL_SCORE = {"Advanced": 1.0, "Intermediate": 0.6, "Beginner": 0.25}

# What each skill category is about, so the embedding compares meaning rather than a bare name.
CATEGORY_MEANING = {
    "programming_languages": "programming language",
    "machine_learning": "machine learning, deep learning, data science",
    "generative_ai": "generative AI, large language models, AI agents",
    "vector_databases": "vector database for AI retrieval",
    "backend_development": "backend web development, APIs",
    "frontend_development": "frontend web development, user interfaces",
    "databases": "databases, data storage and querying",
    "cloud_and_deployment": "cloud, DevOps and deployment",
    "tools": "developer tools",
    "core_computer_science": "computer science fundamentals",
    "other": "technical skill",
}

# Preset interests -> the resume categories and skills that belong to them.
INTEREST_MAP = {
    "artificial intelligence": (["machine_learning", "generative_ai", "vector_databases"], ["Python", "Machine Learning", "PyTorch"]),
    "machine learning": (["machine_learning", "generative_ai"], ["Python", "Machine Learning", "Statistics"]),
    "full-stack": (["frontend_development", "backend_development", "databases"], ["React", "JavaScript", "Node.js", "SQL"]),
    "web": (["frontend_development", "backend_development"], ["React", "JavaScript", "HTML", "CSS"]),
    "cloud": (["cloud_and_deployment"], ["Docker", "AWS", "Kubernetes"]),
    "devops": (["cloud_and_deployment", "tools"], ["Docker", "CI/CD", "Linux"]),
    "data science": (["machine_learning", "databases"], ["Python", "SQL", "Statistics"]),
    "cybersecurity": ([], ["Networking", "Linux", "Security"]),
    "mobile": ([], ["React Native", "JavaScript"]),
}
# Languages that serve these interests even though they sit in the generic language category.
INTEREST_LANGUAGES = {"artificial intelligence": {"Python"}, "machine learning": {"Python"},
                      "data science": {"Python", "SQL", "R"}, "full-stack": {"JavaScript", "TypeScript", "SQL"},
                      "web": {"JavaScript", "TypeScript"}, "devops": {"Bash", "Python", "Go"}}


def _category_of(profile: dict[str, Any], skill: str) -> str:
    for key, group in (profile.get("skills") or {}).items():
        if skill in (group or []):
            return key
    return "other"


def _interest_keys(interests: list[str]) -> list[str]:
    low = " ".join(interests).lower()
    return [key for key in INTEREST_MAP if key in low]


def _embedding_margins(texts: list[str], interests: list[str]) -> list[float | None]:
    """For each skill: cosine to the best-matching interest minus its mean cosine to other career areas.

    Positive = more about this interest than about careers in general. None if BGE is unavailable
    (the hash fallback has no notion of meaning), in which case only the keyword map is used.
    """
    try:
        from app.services.embedding_service import cosine_similarity, embed_texts, embedding_provider_status
        if embedding_provider_status()["provider"] != "bge":
            return [None] * len(texts)
        others = [a for a in REFERENCE_AREAS if a.lower() not in {i.lower() for i in interests}]
        vectors = embed_texts(texts + interests + others)
        n, k = len(texts), len(interests)
        skills, wanted, refs = vectors[:n], vectors[n:n + k], vectors[n + k:]
        margins = []
        for v in skills:
            best = max(cosine_similarity(v, w) for w in wanted)
            baseline = sum(cosine_similarity(v, r) for r in refs) / len(refs) if refs else 0.0
            margins.append(float(best - baseline))  # plain float: numpy values can't be sent as JSON
        return margins
    except Exception as exc:  # embeddings are an enhancement; the keyword map still works
        logger.warning("Focus-skill embedding failed: %s", exc)
        return [None] * len(texts)


def evidence_for(profile: dict[str, Any], skill: str, limit: int = 3) -> list[str]:
    """Short, prompt-ready lines on where a skill appears on the resume. No contact details."""
    ev = skill_evidence(profile, skill)
    lines = []
    for job in ev["jobs"][:2]:
        where = f" at {job['company']}" if job.get("company") else ""
        kind = " (internship)" if job.get("is_internship") else ""
        detail = next((h for h in job.get("highlights") or [] if _contains_any(h, ev["aliases"])), "")
        lines.append(f"Work: {job.get('role') or 'role'}{where}{kind}" + (f" - {detail}" if detail else ""))
    for name in ev["projects"][:2]:
        project = next((p for p in profile.get("projects") or [] if p.get("name") == name), {})
        tech = ", ".join(project.get("technologies") or [])
        lines.append(f"Project: {name}" + (f" ({tech})" if tech else ""))
    for cert in ev["certifications"][:1]:
        lines.append(f"Certification: {cert}")
    return lines[:limit] or ["Listed in the skills section only."]


def select_focus_skills(profile: dict[str, Any] | None, interests: list[str], limit: int = FOCUS_LIMIT) -> list[dict[str, Any]]:
    """Up to ``limit`` skills for the test, strongest-relevant first.

    Resume skills are scored 60% on relevance to the interests and 40% on evidence level. If the
    resume has fewer than 3 skills relevant to the interests, skills from the interest area are added
    (marked "Not on resume") so the test still covers what the student asked to be assessed on.
    """
    profile = profile or {}
    interests = [i for i in interests if i and i.strip()]
    keys = _interest_keys(interests)
    wanted_categories = {c for k in keys for c in INTEREST_MAP[k][0]}
    wanted_languages = {s for k in keys for s in INTEREST_LANGUAGES.get(k, set())}

    skills = list(profile.get("all_skills") or [])
    categories = [_category_of(profile, s) for s in skills]
    texts = [f"{s}: {CATEGORY_MEANING.get(c, 'technical skill')}" for s, c in zip(skills, categories)]
    margins = _embedding_margins(texts, interests) if skills and interests else [None] * len(skills)

    candidates = []
    for skill, category, margin in zip(skills, categories, margins):
        keyword_hit = category in wanted_categories or skill in wanted_languages
        # Generic categories (tools, CS fundamentals) only match an interest through the keyword map.
        embed_hit = margin is not None and margin >= RELEVANT_MARGIN and category not in GENERIC_CATEGORIES
        if keyword_hit:
            relevance = 1.0
        elif margin is not None:
            relevance = max(0.0, min(0.95, margin / FULL_MARGIN))
        else:
            relevance = 0.0
        level = skill_evidence(profile, skill)["level"]
        candidates.append({
            "skill": skill,
            "level": level,
            "category": CATEGORY_LABELS.get(category, "Other"),
            "relevance": round(float(relevance), 2),
            "source": "resume",
            "_score": 0.6 * relevance + 0.4 * LEVEL_SCORE[level],
            "_relevant": keyword_hit or embed_hit or not interests,
        })
    candidates.sort(key=lambda c: -c["_score"])

    chosen = [c for c in candidates if c["_relevant"]][:limit]
    if len(chosen) < 3 and interests:
        on_resume = {s.lower() for s in skills}
        for key in keys:
            for skill in INTEREST_MAP[key][1]:
                if len(chosen) >= 4:
                    break
                if skill.lower() not in on_resume and all(c["skill"] != skill for c in chosen):
                    chosen.append({"skill": skill, "level": "Not on resume", "category": "From your interests",
                                   "relevance": 1.0, "source": "interest"})
    for c in candidates:  # top up with the strongest remaining resume skills
        if len(chosen) >= limit:
            break
        if all(x["skill"] != c["skill"] for x in chosen):
            chosen.append(c)
    if not chosen:
        chosen = [{"skill": s, "level": "Not on resume", "category": "Default", "relevance": 0.0,
                   "source": "default"} for s in ("Python", "Problem Solving")]

    for c in chosen:
        c.pop("_score", None)
        c.pop("_relevant", None)
        c["evidence"] = evidence_for(profile, c["skill"]) if c["source"] == "resume" else []
        c["reason"] = _reason(c, interests)
    return chosen[:limit]


def _reason(c: dict[str, Any], interests: list[str]) -> str:
    if c["source"] == "interest":
        return f"Not on your resume, but part of {interests[0] if interests else 'your interests'}"
    if c["source"] == "default":
        return "General skill, used when the resume and interests give nothing to focus on"
    level = {"Advanced": "Strong evidence", "Intermediate": "Some evidence", "Beginner": "Listed"}[c["level"]]
    match = " · matches your interests" if c["relevance"] >= 0.8 else ""
    return f"{level} on your resume{match}"
