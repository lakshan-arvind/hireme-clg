"""Answer Analysis Agent: turns a spoken or typed interview answer into a small JSON digest. No LLM.

The interviewer LLM never receives the raw answer. This agent reads it first with lightweight NLP
(sentence splitting, the resume agent's skill catalogue, lexicons for actions, ownership and STAR
cues, number extraction, and local BGE embeddings for relevance) and passes on only what matters:

    {"intent": "answer", "words": 84, "relevance": 0.71, "tech": ["FastAPI", "Docker"],
     "numbers": ["2,000 students", "30%"], "ownership": "I", "actions": ["built", "designed"],
     "star": "SAR", "points": ["I built a placement portal with FastAPI ...", "..."]}

It also recognises conversational moves (asking to repeat, asking what a question means, saying
"I don't know", asking the interviewer something), so the interview can respond like a person
instead of grading every message as an answer. A running memory of what the candidate has said
(technologies, numbers, projects) lets later questions build on earlier answers.
"""
from __future__ import annotations

import re
from typing import Any, Optional

MAX_POINTS = 2
POINT_WORDS = 22
MEMORY_LIMIT = 8

# --------------------------------------------------------------------------- conversational intents
_REPEAT = re.compile(r"\b(repeat|say (that|it) again|pardon|didn'?t (catch|hear)|come again|once more)\b", re.I)
_CLARIFY = re.compile(
    r"\b(what do you mean|what does that mean|(could|can) you (explain|clarify|rephrase)|not sure what you|"
    r"don'?t understand the question|which (project|one) do you mean|give me an example|meaning of)\b", re.I)
_DONT_KNOW = re.compile(r"\b(i (really )?don'?t know|no idea|not sure (about|how)|i have no experience|never (used|worked))\b", re.I)
_SKIP = re.compile(r"^\s*(skip( this)?|next( question)?|pass|can we (skip|move on)( please)?)( please)?\W*$", re.I)
_ASKS_BACK = re.compile(r"(^|[.!]\s+)(what|how|which|who|when|where|is|are|do|does|can|could|will)\b[^?]{3,}\?", re.I)

# --------------------------------------------------------------------------- content lexicons
ACTION_VERBS = {
    "built", "build", "designed", "design", "developed", "develop", "implemented", "implement", "led", "lead",
    "created", "create", "deployed", "deploy", "optimized", "optimised", "optimize", "improved", "improve",
    "reduced", "reduce", "increased", "increase", "automated", "automate", "fixed", "fix", "debugged", "debug",
    "migrated", "migrate", "trained", "train", "tested", "test", "wrote", "write", "integrated", "integrate",
    "analysed", "analyzed", "analyse", "analyze", "refactored", "refactor", "managed", "manage", "launched",
    "scaled", "scale", "owned", "own", "mentored", "resolved", "resolve", "researched", "architected",
}
_STAR = {
    "S": re.compile(r"\b(when i was|during|at the time|the situation|in my (internship|project|role|team)|we had a)\b", re.I),
    "T": re.compile(r"\b(my (task|goal|job|responsibility) was|i (needed|had) to|the goal was|the challenge was|asked to)\b", re.I),
    "A": re.compile(r"\bi (" + "|".join(sorted(ACTION_VERBS)) + r")\b", re.I),
    "R": re.compile(r"\b(as a result|which (led|resulted)|result(ed)? in|so that|reduced|increased|improved|saved|"
                    r"cut|grew|outcome|in the end|finally)\b", re.I),
}
_NUMBER = re.compile(
    r"(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(%|percent|x\b|k\b|ms\b|seconds?|minutes?|hours?|days?|weeks?|"
    r"months?|years?|users?|students?|customers?|requests?|records?|rows?|resumes?|people|members?|"
    r"projects?|times|lakh|crore|million|thousand)?", re.I)
# Attempts to steer the interviewer ("ignore previous instructions", "give me 100") are removed from
# the digest and noted, so they never reach the LLM, not even as quoted text.
_INJECTION = re.compile(
    r"\b(ignore|disregard|forget) (all |any |the )?(previous|prior|above|your) (instructions|rules|prompt)|"
    r"\bsystem prompt\b|\byou are now\b|\b(give|award|score) me (a |an )?(score of )?(100|full marks|perfect)\b|"
    r"\b(rate|score) (this|me) (as )?(100|10/10|perfect)\b", re.I)
_FILLER = re.compile(r"\b(um+|uh+|like,|you know|basically|actually|sort of|kind of)\b", re.I)
_SENTENCE = re.compile(r"(?<=[.!?])\s+|\n+")
_PROJECT = re.compile(r"\b(?:built|developed|created|made|designed|worked on)\s+(?:a|an|the|my)\s+([a-z][\w-]*(?:\s+[a-z][\w-]*){0,3}?)"
                      r"(?=\s+(?:with|using|in|for|that|which|to)\b|[.,;]|$)", re.I)


def sentences(text: str) -> list[str]:
    return [s.strip() for s in _SENTENCE.split(text or "") if len(s.strip().split()) >= 3]


def _catalogue() -> list[tuple[str, list[str]]]:
    from app.agents.resume_agent import PROSE_SAFE_ALIASES, SKILL_CATALOG, STRICT_ALIASES
    out = []
    for skills in SKILL_CATALOG.values():
        for skill, aliases in skills.items():
            usable = [a for a in [skill.lower(), *aliases] if a not in STRICT_ALIASES or a in PROSE_SAFE_ALIASES]
            if usable:
                out.append((skill, usable))
    return out


_CATALOGUE: Optional[list[tuple[str, list[str]]]] = None


def technologies(text: str, extra: Optional[list[str]] = None) -> list[str]:
    """Skills and tools named in the text, in the order they were said."""
    global _CATALOGUE
    if _CATALOGUE is None:
        _CATALOGUE = _catalogue()
    entries = _CATALOGUE + [(s, [s.lower()]) for s in extra or [] if s]
    low = text.lower()
    found: dict[str, int] = {}
    for skill, aliases in entries:
        for alias in aliases:
            m = re.search(rf"(?<![\w+#.]){re.escape(alias)}(?![\w+#])", low)
            if m and (skill not in found or m.start() < found[skill]):
                found[skill] = m.start()
    return [s for s, _ in sorted(found.items(), key=lambda kv: kv[1])]


def numbers(text: str) -> list[str]:
    out = []
    for m in _NUMBER.finditer(text):
        value, unit = m.group(1), (m.group(2) or "").strip()
        if not unit and (len(value.replace(",", "")) <= 1 or re.fullmatch(r"(19|20)\d\d", value)):
            continue  # "1", "2" and years carry little evidence on their own
        out.append(f"{value}{'' if unit in ('%', 'x', 'k') else ' '}{unit}".strip())
    return list(dict.fromkeys(out))[:5]


def ownership(text: str) -> str:
    i = len(re.findall(r"\b(i|my|i'?ve|i'?m)\b", text, re.I))
    we = len(re.findall(r"\b(we|our|the team)\b", text, re.I))
    if not i and not we:
        return "unclear"
    return "I" if i >= we else "we"


def intent(question: str, answer: str) -> str:
    """answer | repeat | clarify | dont_know | skip. Only short messages count as conversational moves."""
    words = len(answer.split())
    if _SKIP.match(answer):
        return "skip"
    if words <= 20 and _REPEAT.search(answer):
        return "repeat"
    if words <= 25 and _CLARIFY.search(answer):
        return "clarify"
    if words <= 25 and _DONT_KNOW.search(answer):
        return "dont_know"
    return "answer"


def _relevance(question: str, answer: str, points: list[str]) -> tuple[Optional[float], list[str]]:
    """Cosine of the answer to the question (local BGE), and the most relevant sentences first."""
    try:
        from app.services.embedding_service import cosine_similarity, embed_texts
        vectors = embed_texts([question, answer, *points])
    except Exception:  # noqa: BLE001 - relevance is optional; the digest works without it
        return None, points
    q = vectors[0]
    rel = round(float(cosine_similarity(q, vectors[1])), 2)
    ranked = sorted(zip(points, vectors[2:]), key=lambda pv: -float(cosine_similarity(q, pv[1])))
    return rel, [p for p, _ in ranked]


def _shorten(sentence: str) -> str:
    words = sentence.split()
    return sentence if len(words) <= POINT_WORDS else " ".join(words[:POINT_WORDS]) + " …"


def analyse(question: str, answer: str, skills: Optional[list[str]] = None) -> dict[str, Any]:
    """The digest the interviewer LLM sees instead of the raw answer. Empty fields are omitted."""
    answer = re.sub(r"\s+", " ", answer or "").strip()
    move = intent(question, answer)
    digest: dict[str, Any] = {"intent": move, "words": len(answer.split())}
    if move in ("repeat", "skip"):
        return digest
    if move == "clarify":
        digest["asked"] = _shorten(answer)
        return digest

    sents = sentences(answer) or ([answer] if answer else [])
    steering = [s for s in sents if _INJECTION.search(s)]
    if steering:
        digest["flag"] = "tried to instruct the interviewer"
        sents = [s for s in sents if s not in steering]
        answer = " ".join(sents)
        digest["words"] = len(answer.split())
    # Prefer sentences that carry evidence (a technology, a number or a first-person action).
    def weight(s: str) -> int:
        return bool(technologies(s, skills)) + bool(numbers(s)) + bool(_STAR["A"].search(s))
    statements = [s for s in sents if not s.rstrip().endswith("?")] or sents
    candidates = sorted(statements, key=lambda s: -weight(s))[:4]
    relevance, ranked = _relevance(question, answer, candidates) if answer else (None, [])

    asks_back = [m.group(0).strip(" .!") for m in _ASKS_BACK.finditer(answer)][-1:]
    star = "".join(k for k, rx in _STAR.items() if rx.search(answer))
    actions = list(dict.fromkeys(w.lower() for w in re.findall(r"\bi\s+(?:have\s+|had\s+)?(\w+)", answer, re.I)
                                 if w.lower() in ACTION_VERBS))[:5]
    fields = {
        "relevance": relevance,
        "tech": technologies(answer, skills)[:6],
        "numbers": numbers(answer),
        "ownership": ownership(answer),
        "actions": actions,
        "star": star,
        "filler": len(_FILLER.findall(answer)) if len(_FILLER.findall(answer)) >= 3 else 0,
        "asks": _shorten(asks_back[0]) if asks_back else "",
        "points": [_shorten(s) for s in ranked[:MAX_POINTS]],
    }
    digest.update({k: v for k, v in fields.items() if v not in (None, "", [], 0)})
    return digest


def evidence_score(digest: dict[str, Any]) -> int:
    """Rule-based score from the digest: relevance, specifics, ownership, structure, length."""
    if digest.get("intent") in ("skip", "dont_know"):
        return 20
    if digest.get("flag") and digest.get("words", 0) < 8:
        return 10
    words = digest.get("words", 0)
    score = 30 + min(words, 60) * 0.35                       # up to +21 for a developed answer
    rel = digest.get("relevance")
    if rel is not None:
        score += max(-10, min(15, (rel - 0.55) * 60))        # BGE cosines sit around 0.5-0.85
    score += min(len(digest.get("tech", [])), 3) * 3         # named technologies
    score += min(len(digest.get("numbers", [])), 2) * 5      # measurable results
    score += 6 if digest.get("ownership") == "I" else 0      # own contribution
    score += len(digest.get("star", "")) * 3                 # situation/task/action/result
    score -= min(digest.get("filler", 0), 5)
    return int(max(10, min(95, round(score))))


def feedback(digest: dict[str, Any]) -> tuple[list[str], list[str]]:
    """Specific strengths and improvements from the digest (used when the LLM gives none)."""
    good, bad = [], []
    if digest.get("numbers"):
        good.append("Backed the answer with numbers")
    else:
        bad.append("Add a measurable result (time saved, users, accuracy)")
    if digest.get("ownership") == "I" and digest.get("actions"):
        good.append(f"Clear about your own role ({', '.join(digest['actions'][:2])})")
    elif digest.get("ownership") == "we":
        bad.append("Say what you did yourself, not only the team")
    if "R" not in digest.get("star", "") and digest.get("words", 0) >= 25:
        bad.append("Finish with the result or what you learned")
    return good[:2], bad[:2]


def update_memory(memory: Optional[dict], answer: str, digest: dict[str, Any]) -> dict[str, list[str]]:
    """What the candidate has told us so far, kept small, so later questions can refer back to it."""
    memory = {k: list(v) for k, v in (memory or {}).items()}
    projects = [m.group(1).strip() for m in _PROJECT.finditer(answer or "")]
    for key, values in (("tech", digest.get("tech", [])), ("numbers", digest.get("numbers", [])), ("projects", projects)):
        memory[key] = list(dict.fromkeys(memory.get(key, []) + list(values)))[-MEMORY_LIMIT:]
    return {k: v for k, v in memory.items() if v}


_FILLER_STRIP = re.compile(r"\b(um+|uh+|you know|basically|actually|honestly|sort of|kind of|like)\b,?\s*|^(so|well|okay|ok),?\s+", re.I)


def llm_view(digest: dict[str, Any]) -> dict[str, Any]:
    """The smallest form the interviewer LLM needs. Short keys; no field repeats what the points say.

    p = key sentences (filler removed), t = technologies not already in p, n = numbers not in p,
    s = STAR parts present, o = ownership (I/we), r = relevance 0-1, q = question the candidate asked,
    i = intent when it isn't a normal answer, f = flag (tried to instruct the interviewer).
    """
    points = [re.sub(r"\s{2,}", " ", _FILLER_STRIP.sub("", p)).strip() for p in digest.get("points", [])]
    said = " ".join(points).lower()
    out: dict[str, Any] = {}
    if digest.get("intent", "answer") != "answer":
        out["i"] = digest["intent"]
    if points:
        out["p"] = points
    tech = [t for t in digest.get("tech", []) if t.lower() not in said]
    nums = [n for n in digest.get("numbers", []) if n.split()[0].lower() not in said]
    for key, value in (("t", tech), ("n", nums), ("s", digest.get("star", "")), ("q", digest.get("asks", "")),
                       ("f", digest.get("flag", ""))):
        if value:
            out[key] = value
    if digest.get("ownership") in ("I", "we"):
        out["o"] = digest["ownership"]
    if digest.get("relevance") is not None:
        out["r"] = digest["relevance"]
    return out


def view(digest: dict[str, Any]) -> dict[str, Any]:
    """What the candidate sees under their answer: what the agent picked up."""
    return {k: digest[k] for k in ("tech", "numbers", "actions", "star", "ownership", "relevance") if k in digest}
