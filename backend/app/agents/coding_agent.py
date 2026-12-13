"""Coding Agent: picks level-matched coding problems from the bank. No LLM.

Difficulty follows the student's Python level on the resume (Advanced -> two medium problems,
Intermediate -> one easy + one medium, Beginner or not listed -> two easy). Problems whose tags
match the focus skills (e.g. Cosine Similarity for an ML/RAG resume) are preferred, so the coding
round relates to the resume. Answers are graded by running hidden tests in the sandbox.
"""
from __future__ import annotations

import json
import random
from functools import lru_cache
from pathlib import Path
from typing import Any

BANK_FILE = Path(__file__).resolve().parents[1] / "data" / "coding_problems.json"
PROBLEMS_PER_TEST = 2
PLAN = {"Advanced": ("medium", "medium"), "Intermediate": ("easy", "medium"),
        "Beginner": ("easy", "easy"), "Not on resume": ("easy", "easy")}
# Sessions created before the bank used these ids for the first two problems.
LEGACY_IDS = {"code_1": "two_sum", "code_2": "is_palindrome"}


@lru_cache(maxsize=1)
def problems() -> dict[str, dict[str, Any]]:
    return {p["id"]: p for p in json.loads(BANK_FILE.read_text(encoding="utf-8"))}


def hidden_tests(problem_id: str) -> list[tuple[str, Any]]:
    p = problems().get(LEGACY_IDS.get(problem_id, problem_id))
    return [(call, expected) for call, expected in p["tests"]] if p else []


def python_level(focus: list[dict[str, Any]], profile: dict[str, Any] | None) -> str:
    """The student's Python level: from the focus list, else the resume, else Beginner."""
    for f in focus or []:
        if f.get("skill") == "Python" and f.get("level") in PLAN:
            return f["level"]
    if profile and "Python" in (profile.get("all_skills") or []):
        from app.agents.resume_agent import skill_evidence
        return skill_evidence(profile, "Python")["level"]
    return "Beginner"


def select_problems(focus: list[dict[str, Any]], profile: dict[str, Any] | None = None,
                    rng: random.Random | None = None, per_problem: list[list[str]] | None = None) -> list[dict[str, Any]]:
    """`per_problem` (job applications): the skills each problem should prefer, e.g. job skills for the
    first and resume skills for the second (J3's 60/40)."""
    rng = rng or random.Random()
    level = python_level(focus, profile)
    focus_skills = [f.get("skill") for f in focus or [] if f.get("skill")]
    chosen: list[dict[str, Any]] = []
    for n, difficulty in enumerate(PLAN[level][:PROBLEMS_PER_TEST]):
        pool = [p for p in problems().values() if p["difficulty"] == difficulty and p not in chosen]
        # Prefer problems tagged with a focus skill (ignoring the generic "Python" tag), strongest first.
        prefer = (per_problem[n] if per_problem and n < len(per_problem) else []) + focus_skills
        for skill in prefer:
            matches = [p for p in pool if skill in p["tags"] and skill != "Python"]
            if matches:
                pool = matches
                break
        chosen.append(rng.choice(pool))
    return [_public(p, n, level) for n, p in enumerate(chosen, 1)]


def _public(p: dict[str, Any], n: int, level: str) -> dict[str, Any]:
    matched = next((t for t in p["tags"] if t != "Python"), "Python")
    return {
        "id": f"code_{n}", "runner_id": p["id"], "language": "python", "title": p["title"],
        "question": p["question"], "hint": p["hint"], "starter_code": p["starter_code"],
        "test_cases": p["examples"], "difficulty": p["difficulty"], "skill": matched,
        "level_basis": f"Python level on your resume: {level}",
    }
