"""Question Agent: builds the quiz from a reusable question bank, and calls the LLM only for gaps.

    focus skills (Resume Context Agent) -> difficulty per skill from its resume level
      -> questions from the bank (curated seed + previously generated ones)
      -> ONE batched gpt-4o-mini call for skill/difficulty pairs the bank can't cover
      -> every generated question is checked, then saved to the bank so later students reuse it

Bank questions are deliberately not personalised (no resume details), so one generated question
serves every student with that skill and level. Embeddings (local BGE, 0 tokens) reject generated
questions that mean the same as one already in the bank.
"""
from __future__ import annotations

import json
import logging
import random
import re
import uuid
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

from app.config import settings

logger = logging.getLogger(__name__)

SEED_FILE = Path(__file__).resolve().parents[1] / "data" / "question_bank_seed.json"
QUIZ_SIZE = 6
DIFFICULTIES = ("easy", "medium", "hard")
LEVEL_TO_DIFFICULTY = {"Advanced": "hard", "Intermediate": "medium", "Beginner": "easy", "Not on resume": "easy"}
DUPLICATE_COSINE = 0.93   # bge-small: rewordings of one question score above this; distinct ones below
GENERAL_SKILLS = ("Data Structures", "Algorithms")

# Skills the bank may not hold, mapped to a related bank skill - used only when the LLM can't fill a gap.
RELATED = {
    "TypeScript": "JavaScript", "Next.js": "React", "Vue.js": "JavaScript", "Angular": "JavaScript",
    "Express.js": "Node.js", "Django": "Python", "Flask": "Python", "PostgreSQL": "SQL", "MySQL": "SQL",
    "SQLite": "SQL", "MongoDB": "SQL", "Scikit-learn": "Machine Learning", "Pandas": "Python", "NumPy": "Python",
    "PyTorch": "Deep Learning", "TensorFlow": "Deep Learning", "Keras": "Deep Learning",
    "Computer Vision": "Deep Learning", "Statistics": "Machine Learning", "Data Analysis": "Machine Learning",
    "Generative AI": "Large Language Models", "Prompt Engineering": "Large Language Models",
    "AI Agents": "Large Language Models", "LangChain": "Retrieval-Augmented Generation",
    "LlamaIndex": "Retrieval-Augmented Generation", "LangGraph": "Large Language Models",
    "FAISS": "Retrieval-Augmented Generation", "Pinecone": "Retrieval-Augmented Generation",
    "ChromaDB": "Retrieval-Augmented Generation", "Embeddings": "Retrieval-Augmented Generation",
    "Kubernetes": "Docker", "CI/CD": "Git", "GitHub": "Git", "GitHub Actions": "Git",
    "Azure": "AWS", "Google Cloud Platform": "AWS", "GraphQL": "REST APIs", "Microservices": "REST APIs",
    "Object-Oriented Programming": "Java", "System Design": "REST APIs", "C++": "Data Structures",
    "C": "Data Structures", "Go": "Data Structures",
}

SYSTEM_PROMPT = (
    "You write multiple-choice questions for a technical skills assessment of students and early-career "
    "engineers. Rules: exactly one clearly correct answer and three plausible but wrong options; no "
    "'all of the above' or 'none of the above'; no trick wording; question under 220 characters; each "
    "option under 90 characters; questions must be self-contained; the correct option must not repeat a "
    "distinctive word from the question; all four options similar in length and style. Difficulty: easy = "
    "core concepts and basic usage; medium = applying a concept to a short concrete situation or spotting "
    "a common mistake; hard = a specific scenario that needs reasoning about trade-offs, internals, "
    "performance or a failure - never a definition. Respond with JSON only: {\"questions\": [{\"skill\": str, \"difficulty\": str, "
    "\"question\": str, \"options\": [4 strings], \"correct_index\": 0-3, \"explanation\": "
    "\"one short sentence\"}]}"
)
TOKENS_PER_QUESTION = 110


@lru_cache(maxsize=1)
def _seed() -> tuple[dict[str, Any], ...]:
    return tuple(json.loads(SEED_FILE.read_text(encoding="utf-8")))


def _norm(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", text.lower()).strip()


# --------------------------------------------------------------------------- bank storage
async def _learned(db, skill: str, difficulty: str) -> list[dict[str, Any]]:
    """Previously generated questions for one skill/difficulty. Empty if the table isn't there yet."""
    try:
        rows = await db.question_bank.find({"skill": skill, "difficulty": difficulty}).to_list(length=200)
    except Exception as exc:
        logger.warning("question_bank unavailable (apply the question_bank migration): %s", exc)
        return []
    return [r for r in rows if r.get("question") and len(r.get("options") or []) == 4]


async def _save(db, question: dict[str, Any]) -> bool:
    try:
        await db.question_bank.insert_one(dict(question))
        return True
    except Exception as exc:
        logger.warning("Could not save generated question to the bank: %s", exc)
        return False


async def bank_questions(db, skill: str, difficulty: str) -> list[dict[str, Any]]:
    seed = [q for q in _seed() if q["skill"] == skill and q["difficulty"] == difficulty]
    return seed + await _learned(db, skill, difficulty)


# --------------------------------------------------------------------------- checks
def validate_question(q: Any, wanted: dict[tuple[str, str], int]) -> Optional[dict[str, Any]]:
    """Return a clean question, or None if it is unusable."""
    if not isinstance(q, dict):
        return None
    skill, difficulty = str(q.get("skill", "")).strip(), str(q.get("difficulty", "")).strip().lower()
    key = next((k for k in wanted if k[0].lower() == skill.lower() and k[1] == difficulty), None)
    question = str(q.get("question", "")).strip()
    options = q.get("options")
    ci = q.get("correct_index")
    if key is None or not (10 <= len(question) <= 300) or not isinstance(options, list) or len(options) != 4:
        return None
    options = [str(o).strip() for o in options]
    if any(not o or len(o) > 150 for o in options) or len({_norm(o) for o in options}) != 4:
        return None
    if any(re.search(r"(?i)\b(all|none) of the above\b", o) for o in options):
        return None
    if isinstance(ci, bool) or not isinstance(ci, int) or not 0 <= ci <= 3:
        return None
    if _gives_answer_away(question, options, ci):
        return None
    return {"skill": key[0], "difficulty": key[1], "question": question, "options": options,
            "correct_index": ci, "explanation": str(q.get("explanation", "")).strip()[:200]}


_STOP = {"what", "which", "when", "does", "with", "that", "this", "from", "your", "used", "using", "most",
         "best", "following", "main", "primary", "primarily", "following", "about", "into", "have", "they"}


def _words(text: str) -> set[str]:
    words = set(re.findall(r"[a-z][a-z0-9+#.-]{3,}", text.lower()))
    return {w.rstrip("s") for w in words if w not in _STOP}


def _gives_answer_away(question: str, options: list[str], ci: int) -> bool:
    """True if the correct option shares a distinctive word with the question that no wrong option has."""
    q = _words(question)
    wrong = set().union(*(_words(o) for i, o in enumerate(options) if i != ci))
    return bool((_words(options[ci]) & q) - wrong)


def _duplicates(candidates: list[dict], existing: list[dict]) -> set[int]:
    """Indexes of candidates that repeat an existing question (or each other), by text or meaning."""
    dupes: set[int] = set()
    seen_text = {_norm(e["question"]) for e in existing}
    for i, c in enumerate(candidates):
        if _norm(c["question"]) in seen_text:
            dupes.add(i)
        seen_text.add(_norm(c["question"]))
    try:
        from app.services.embedding_service import cosine_similarity, embed_texts, embedding_provider_status
        if embedding_provider_status()["provider"] != "bge":
            return dupes
        texts = [c["question"] for c in candidates] + [e["question"] for e in existing]
        vectors = embed_texts(texts)
        cand, old = vectors[:len(candidates)], vectors[len(candidates):]
        for i, v in enumerate(cand):
            others = old + [cand[j] for j in range(i) if j not in dupes]
            if any(float(cosine_similarity(v, o)) >= DUPLICATE_COSINE for o in others):
                dupes.add(i)
    except Exception as exc:
        logger.warning("Duplicate check by meaning skipped: %s", exc)
    return dupes


# --------------------------------------------------------------------------- generation
async def _generate(gaps: dict[tuple[str, str], int]) -> list[dict[str, Any]]:
    """One LLM call for every gap. Returns checked questions (possibly fewer than asked)."""
    from app.services.llm_service import call_llm_structured

    total = sum(gaps.values())
    lines = "\n".join(f"- {skill}, {difficulty}, {n} question{'s' if n > 1 else ''}"
                      for (skill, difficulty), n in gaps.items())
    result = await call_llm_structured(
        purpose="quiz.generate",
        system=SYSTEM_PROMPT,
        user=f"Write these questions:\n{lines}",
        max_tokens=TOKENS_PER_QUESTION * total + 60,
        temperature=0.5,
        validate=lambda r: isinstance(r.get("questions"), list),
    )
    if not result:
        return []
    remaining = dict(gaps)
    out = []
    for raw in result["questions"]:
        q = validate_question(raw, remaining)
        if q and remaining.get((q["skill"], q["difficulty"]), 0) > 0:
            remaining[(q["skill"], q["difficulty"])] -= 1
            out.append(q)
    return out


def _shuffle(q: dict[str, Any], rng: random.Random) -> dict[str, Any]:
    """Shuffle options so the answer position can't be guessed (LLMs favour the first options)."""
    order = list(range(4))
    rng.shuffle(order)
    return {**q, "options": [q["options"][i] for i in order], "correct_index": order.index(q["correct_index"])}


def _slots(focus: list[dict[str, Any]], size: int) -> list[tuple[str, str, int]]:
    """(skill, difficulty, count): two questions each for the top 3 focus skills, by default."""
    skills = [f for f in focus if f.get("skill")][:3] or [{"skill": "Python", "level": "Intermediate"}]
    per, extra = divmod(size, len(skills))
    return [(f["skill"], LEVEL_TO_DIFFICULTY.get(f.get("level"), "medium"), per + (1 if i < extra else 0))
            for i, f in enumerate(skills)]


async def build_quiz(db, focus: list[dict[str, Any]], size: int = QUIZ_SIZE, rng: random.Random | None = None,
                     slots: list[tuple[str, str, int]] | None = None) -> dict[str, Any]:
    """`slots` (job applications): exact (skill, difficulty, count) to ask, from job_match_agent.plan_focus."""
    rng = rng or random.Random()
    picked: list[dict[str, Any]] = []
    used: set[str] = set()
    gaps: dict[tuple[str, str], int] = {}
    pools: dict[tuple[str, str], list[dict]] = {}

    for skill, difficulty, count in (slots or _slots(focus, size)):
        pool = [q for q in await bank_questions(db, skill, difficulty) if q["question"] not in used]
        pools[(skill, difficulty)] = pool
        for q in rng.sample(pool, min(count, len(pool))):
            used.add(q["question"])
            picked.append({**q, "origin": "bank"})
        if count > len(pool):
            gaps[(skill, difficulty)] = count - len(pool)

    generated = saved = 0
    from app.services.llm_service import is_llm_configured
    llm_called = bool(gaps) and is_llm_configured()
    if gaps:
        fresh = await _generate(gaps)
        existing = [q for pool in pools.values() for q in pool]
        dupes = _duplicates(fresh, existing)
        for i, q in enumerate(fresh):
            if i in dupes:
                continue
            gaps[(q["skill"], q["difficulty"])] -= 1
            # "question_id", not "id": the table's own primary key is a UUID column called id.
            record = {**q, "question_id": f"gen-{uuid.uuid4().hex[:12]}", "source": "llm", "model": settings.MODEL_NAME,
                      "created_at": datetime.now(timezone.utc).isoformat()}
            saved += await _save(db, record)
            used.add(q["question"])
            picked.append({**record, "origin": "generated"})
            generated += 1

    fallback = 0
    for (skill, difficulty), missing in gaps.items():  # LLM off or short: borrow related bank questions
        for alt in _fallback_pools(skill, difficulty):
            if missing <= 0:
                break
            pool = [q for q in await bank_questions(db, *alt) if q["question"] not in used]
            for q in rng.sample(pool, min(missing, len(pool))):
                used.add(q["question"])
                picked.append({**q, "origin": "fallback", "asked_for": skill})
                missing -= 1
                fallback += 1

    questions = []
    for n, q in enumerate(picked, 1):
        q = _shuffle(q, rng)
        questions.append({
            "id": f"mcq_{n}", "question": q["question"], "options": q["options"],
            "correct_index": q["correct_index"], "skill": q.get("asked_for") or q["skill"],
            "difficulty": q["difficulty"], "origin": q["origin"], "bank_id": q.get("question_id") or q.get("id"),
            "explanation": q.get("explanation", ""),
        })
    return {"questions": questions,
            "stats": {"from_bank": sum(q["origin"] == "bank" for q in questions), "generated": generated,
                      "saved_to_bank": int(saved), "fallback": fallback, "llm_calls": int(llm_called)}}


def _fallback_pools(skill: str, difficulty: str) -> list[tuple[str, str]]:
    order = [d for d in (difficulty, "medium", "easy", "hard") if d in DIFFICULTIES]
    related = [RELATED[skill]] if skill in RELATED else []
    out = [(s, d) for s in [skill] + related + list(GENERAL_SKILLS) for d in dict.fromkeys(order)]
    return out
