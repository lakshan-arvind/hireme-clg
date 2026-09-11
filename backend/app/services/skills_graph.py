"""Skill adjacency graph for related-skill expansion during matching."""
from typing import Iterable, List, Set

# Parent skill -> related / prerequisite skills
SKILL_GRAPH: dict[str, list[str]] = {
    "python": ["fastapi", "django", "flask", "data structures", "sql", "machine learning"],
    "javascript": ["react", "node.js", "typescript", "html", "css"],
    "react": ["javascript", "typescript", "redux", "next.js", "frontend"],
    "machine learning": ["python", "pytorch", "tensorflow", "statistics", "sql"],
    "deep learning": ["machine learning", "pytorch", "tensorflow", "computer vision"],
    "fastapi": ["python", "rest apis", "docker", "sql"],
    "docker": ["kubernetes", "devops", "ci/cd", "linux"],
    "sql": ["postgresql", "mongodb", "database design"],
    "system design": ["distributed systems", "microservices", "aws", "scalability"],
    "aws": ["cloud", "docker", "terraform", "devops"],
    "communication": ["team collaboration", "presentation", "leadership"],
    "problem solving": ["data structures", "algorithms", "python"],
}


def _norm(skill: str) -> str:
    return skill.strip().lower()


def expand_skills(skills: Iterable[str], depth: int = 1) -> Set[str]:
    base = {_norm(s) for s in skills if s and s.strip()}
    expanded = set(base)
    for _ in range(depth):
        next_layer: Set[str] = set()
        for sk in expanded:
            for related in SKILL_GRAPH.get(sk, []):
                next_layer.add(_norm(related))
        expanded |= next_layer
    return expanded


def graph_overlap_score(candidate_skills: Iterable[str], required_skills: Iterable[str]) -> float:
    cand = expand_skills(candidate_skills, depth=1)
    req = {_norm(s) for s in required_skills if s and s.strip()}
    if not req:
        return 0.5
    hits = 0
    for r in req:
        if r in cand:
            hits += 1
            continue
        if any(r in c or c in r for c in cand):
            hits += 0.75
    return min(1.0, hits / len(req))


def suggest_learning_path(missing: List[str], limit: int = 5) -> List[str]:
    suggestions: list[str] = []
    for sk in missing:
        related = SKILL_GRAPH.get(_norm(sk), [])
        for r in related[:2]:
            if r not in suggestions:
                suggestions.append(r.title())
        if len(suggestions) >= limit:
            break
    return suggestions[:limit]
