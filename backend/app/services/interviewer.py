"""Aria — the HireMe AI interviewer shared by every interview in the platform.

The interview runs like a real one: Aria introduces herself, asks the candidate to
introduce themselves, then reacts to each answer with a follow-up before moving
through background, technical, behavioural and closing questions. With an LLM
configured she phrases follow-ups herself; without one, a rule-based interviewer
picks up skills and details from the answer so the conversation still adapts.
"""
import re
from typing import Any, Dict, List, Optional

import asyncio

from app.agents import answer_agent, interview_agent

INTERVIEWER = {
    "name": "Aria Mitchell",
    "title": "Senior Talent Partner, HireMe",
}

# One question per stage; total turns == len(STAGES).
STAGES = [
    {"id": "intro", "label": "Introduction"},
    {"id": "background", "label": "Background"},
    {"id": "technical", "label": "Technical depth"},
    {"id": "behavioral", "label": "Behavioural"},
    {"id": "closing", "label": "Motivation & wrap-up"},
]
TOTAL_TURNS = len(STAGES)

INTRO_QUESTION = "Could you please introduce yourself — your background, what you are studying or working on, and what you enjoy building?"

TECH_TERMS = [
    "python", "java", "javascript", "typescript", "react", "node", "fastapi", "django", "flask", "sql",
    "postgres", "mongodb", "docker", "kubernetes", "aws", "azure", "gcp", "machine learning", "deep learning",
    "pytorch", "tensorflow", "nlp", "data science", "pandas", "rest", "api", "microservices", "c++", "go",
    "html", "css", "git", "linux", "devops", "ci/cd", "spring", "android", "flutter", "excel", "power bi",
]

_STAR_WORDS = ("situation", "task", "action", "result", "challenge", "team", "led", "resolved", "learned", "outcome")


def first_name(name: str) -> str:
    return (name or "").strip().split(" ")[0] or "there"


def opening_line(candidate_name: str, role: str, company: str = "") -> str:
    at_company = f" at {company}" if company else ""
    return (
        f"Hello {first_name(candidate_name)}, welcome, and thank you for joining me today. "
        f"I'm {INTERVIEWER['name']}, a senior talent partner here at HireMe, and I'll be interviewing you "
        f"for the {role or 'software engineering'} role{at_company}. "
        "Think of this as a real interview: I'll ask you a few questions and follow up on what you tell me. "
        "You can answer by speaking or by typing. Let's begin."
    )


def _mentioned_terms(answer: str, skills: List[str]) -> List[str]:
    found = []
    for term in list(skills or []) + TECH_TERMS:
        t = str(term).strip()
        if not t or t.lower() in [f.lower() for _, f in found]:
            continue
        match = re.search(rf"(?<![a-z]){re.escape(t)}(?![a-z])", answer, re.IGNORECASE)
        if match:
            # Echo the candidate's own spelling ("FastAPI", not "fastapi").
            found.append((match.start(), match.group(0)))
    # Quote terms in the order the candidate said them.
    return [term for _, term in sorted(found)]


def _acknowledge(answer: str, candidate_name: str) -> str:
    words = len(answer.split())
    name = first_name(candidate_name)
    if words < 12:
        return f"Thanks, {name}."
    if re.search(r"\d", answer):
        return "Thank you — I like that you backed that up with concrete numbers."
    if words > 60:
        return "Thank you, that's a detailed answer."
    return f"Thank you for sharing that, {name}."


def _rule_based_question(stage: str, answer: str, skills: List[str], role: str, company: str) -> str:
    terms = _mentioned_terms(answer, skills)
    short = len(answer.split()) < 12
    focus = terms[0] if terms else (skills[0] if skills else "your main technical skill")
    if stage == "background":
        if short:
            return "Could you tell me a bit more about yourself — for example, a project or experience you're proud of and what your role in it was?"
        if terms:
            return f"You mentioned {', '.join(terms[:2])}. Can you walk me through a project where you used {terms[0]} — what problem were you solving and what did you build?"
        return "That's a good overview. Which project or experience best represents your skills, and what exactly was your contribution?"
    if stage == "technical":
        return (
            f"Let's go a little deeper on {focus}. Suppose something you built with {focus} became slow or started failing "
            "for real users — how would you find the cause, and what would you change?"
        )
    if stage == "behavioral":
        return (
            "Tell me about a time something went wrong in a project or a team — a missed deadline, a bug, or a disagreement. "
            "What was the situation, what did you do, and what was the result?"
        )
    target = f"{role} role at {company}" if company else f"{role} role"
    return f"Finally, why are you interested in this {target}, and where do you see yourself growing in the next two years?"


def score_answer(question: str, answer: str) -> Dict[str, Any]:
    """Heuristic score used when no LLM is configured: length, specifics, structure."""
    words = len(answer.split())
    # ~25 words of substance ≈ 65, 50+ words ≈ 90, before bonuses for specifics.
    score = 40 + min(words, 50)
    if re.search(r"\d", answer):
        score += 8
    if any(w in answer.lower() for w in _STAR_WORDS):
        score += 7
    score = int(max(20, min(95, round(score))))
    strengths, improvements = [], []
    if words >= 40:
        strengths.append("Detailed, well-developed answer")
    else:
        improvements.append("Expand your answer with a concrete example")
    if re.search(r"\d", answer):
        strengths.append("Used measurable results")
    else:
        improvements.append("Quantify impact (numbers, time saved, users)")
    return {"overall_score": score, "strengths": strengths, "improvements": improvements}


MAX_CLARIFICATIONS = 2  # per question; after that the message is treated as the answer


def _memory(transcript: List[dict]) -> Dict[str, list]:
    """What the candidate has said so far, rebuilt from the stored digests (no LLM)."""
    memory: Dict[str, list] = {}
    for t in transcript:
        if t.get("digest") and t.get("answer"):
            memory = answer_agent.update_memory(memory, t["answer"], t["digest"])
    return memory


async def next_turn(
    transcript: List[dict],
    answer: str,
    *,
    candidate_name: str,
    role: str,
    company: str = "",
    skills: Optional[List[str]] = None,
    grounding: Optional[Dict[str, dict]] = None,
) -> Dict[str, Any]:
    """Advance the interview. Mutates ``transcript`` and returns the turn payload for the client.

    The Answer Analysis Agent reads every message first (NLP, no tokens). Conversational moves are
    handled like a person would: "can you repeat that?" repeats the question (no LLM), "what do you
    mean?" gets a simpler version (one small call); neither counts as an answer. Real answers reach
    the LLM only as a compact digest, in one call that scores them and continues the conversation.
    """
    skills = skills or []
    grounding = grounding or {}

    if not transcript:
        intro = opening_line(candidate_name, role, company)
        transcript.append({"stage": "intro", "question": INTRO_QUESTION, "answer": "", "score": None})
        return _payload(transcript, intro, INTRO_QUESTION, completed=False)

    current = transcript[-1]
    if not answer:
        return _payload(transcript, "", current.get("question", ""), completed=False)

    question = current.get("question", "")
    digest = await asyncio.to_thread(answer_agent.analyse, question, answer, skills)
    clarifications = current.setdefault("clarifications", [])

    # ---- conversational moves: not an answer, the same question stays open
    if digest["intent"] in ("repeat", "clarify") and len(clarifications) < MAX_CLARIFICATIONS:
        current["answer"] = ""
        if digest["intent"] == "repeat":
            reply, new_question = "Of course, here it is again.", question
        else:
            stage_grounding = grounding.get(current.get("stage"))
            result = await interview_agent.clarify(question=question, asked=digest.get("asked", answer),
                                                   grounding=stage_grounding)
            reply, new_question = ((result["reply"], result["question"]) if result else
                                   ("Let me put it another way.", _simpler(current.get("stage", ""), question)))
        clarifications.append({"asked": answer[:300], "intent": digest["intent"], "reply": reply})
        current["question"] = new_question
        payload = _payload(transcript, reply, new_question, completed=False)
        payload.update({"kind": digest["intent"], "heard": {"intent": digest["intent"]}})
        return payload

    answered = sum(1 for t in transcript if t.get("score") is not None) + 1
    finished = answered >= TOTAL_TURNS
    next_stage = None if finished else STAGES[answered]
    memory = _memory(transcript)

    result = None
    if len(answer.split()) >= interview_agent.MIN_WORDS or digest["intent"] in ("dont_know", "skip"):
        if finished:
            result = await interview_agent.judge_final(role=role, company=company, question=question,
                                                       digest=digest, memory=memory)
        else:
            result = await interview_agent.judge_and_ask(
                role=role, company=company, question=question, digest=digest,
                next_stage=next_stage["id"], next_stage_label=next_stage["label"],
                grounding=grounding.get(next_stage["id"]),
                asked=[t.get("question", "") for t in transcript], memory=memory,
            )

    evidence = answer_agent.evidence_score(digest)
    nlp_good, nlp_bad = answer_agent.feedback(digest)
    score = interview_agent.blend(result["score"] if result else None, evidence)
    current.update({
        "answer": answer,
        "score": interview_agent.cap_for_length(score, answer),
        "strengths": ([result["strength"]] if result and result.get("strength") else []) or nlp_good,
        "improvements": ([result["improvement"]] if result and result.get("improvement") else []) or nlp_bad,
        "scored_by": "ai+nlp" if result else "nlp",
        "digest": digest,
    })

    if finished:
        closing = (
            f"Thank you, {first_name(candidate_name)} — that brings us to the end of the interview. "
            "I enjoyed our conversation. I'm putting your performance report together now."
        )
        payload = _payload(transcript, closing, "", completed=True, last_score=current["score"])
        payload["heard"] = answer_agent.view(digest)
        return payload

    stage = next_stage["id"]
    stage_grounding = grounding.get(stage)
    if result:
        acknowledgement, next_question = result.get("ack") or _acknowledge(answer, candidate_name), result["question"]
    else:
        acknowledgement = ("No problem, let's move on." if digest["intent"] in ("dont_know", "skip")
                           else _acknowledge(answer, candidate_name))
        # Ask about the resume item when there is one; otherwise follow what the candidate just said.
        next_question = (interview_agent.grounded_question(stage, stage_grounding, role)
                         or _rule_based_question(stage, answer, skills, role, company))
    transcript.append({
        "stage": stage, "question": next_question, "answer": "", "score": None,
        **({"grounded_on": stage_grounding["evidence"]} if stage_grounding else {}),
    })
    payload = _payload(transcript, acknowledgement, next_question, completed=False, last_score=current["score"])
    payload["heard"] = answer_agent.view(digest)
    return payload


_SIMPLER = {
    "intro": "In a few sentences: what are you studying or working on, and what do you like building?",
    "background": "Pick one project you worked on. What was it for, and which part did you build yourself?",
    "technical": "Think of something you built that broke or ran slowly. How did you find the problem, and how did you fix it?",
    "behavioral": "Tell me about one time something went wrong in a team or project, and what you did about it.",
    "closing": "Why does this role interest you, and what would you like to learn in it?",
}


def _simpler(stage: str, question: str) -> str:
    return _SIMPLER.get(stage, question)


def _payload(transcript: List[dict], acknowledgement: str, question: str, *, completed: bool, last_score=None) -> Dict[str, Any]:
    answered = sum(1 for t in transcript if t.get("score") is not None)
    stage_id = transcript[-1].get("stage", "intro") if transcript else "intro"
    spoken = " ".join(p for p in (acknowledgement, question) if p)
    payload = {
        "interviewer": INTERVIEWER,
        "acknowledgement": acknowledgement,
        "question": question,
        "tts_text": spoken,
        "stage": stage_id,
        "stage_label": next((s["label"] for s in STAGES if s["id"] == stage_id), ""),
        "turn": min(answered + (0 if completed else 1), TOTAL_TURNS),
        "total_turns": TOTAL_TURNS,
        "completed": completed,
        "grounded_on": (transcript[-1].get("grounded_on", "") if transcript and not completed else ""),
        "kind": "question",
    }
    if last_score is not None:
        payload["last_score"] = last_score
    return payload


READY_THRESHOLD = 70


def build_interview_report(transcript: List[dict], *, candidate_name: str, role: str, company: str = "") -> Dict[str, Any]:
    """Evaluation report for a standalone mock interview, scored from the real answers."""
    by_stage = {t.get("stage"): t for t in transcript if t.get("score") is not None}
    scores = [t["score"] for t in by_stage.values()]
    overall = round(sum(scores) / len(scores)) if scores else 0

    def stage_score(*ids):
        vals = [by_stage[i]["score"] for i in ids if i in by_stage]
        return round(sum(vals) / len(vals)) if vals else overall

    breakdown = {
        "technicalKnowledge": stage_score("technical"),
        "problemSolving": stage_score("technical", "behavioral"),
        "communication": overall,
        "domainKnowledge": stage_score("background", "technical"),
        "behavioralSTAR": stage_score("behavioral"),
        "roleReadiness": stage_score("closing", "intro"),
    }
    strengths = list(dict.fromkeys(s for t in by_stage.values() for s in t.get("strengths", [])))[:5]
    improvements = list(dict.fromkeys(s for t in by_stage.values() for s in t.get("improvements", [])))[:5]
    ready = overall >= READY_THRESHOLD
    target = f"{company} {role}".strip()
    matrix = []
    for stage in STAGES:
        current = by_stage.get(stage["id"], {}).get("score")
        if current is None:
            continue
        gap = READY_THRESHOLD - current
        matrix.append({
            "skill": stage["label"],
            "current": current,
            "required": READY_THRESHOLD,
            "status": "Exceeds" if gap <= 0 else ("Near Match" if gap <= 10 else ("Moderate Gap" if gap <= 20 else "Critical Gap")),
            **({"impact": f"Strengthen this before your next {role} interview"} if gap > 10 else {}),
        })
    return {
        "candidateName": candidate_name,
        "interviewer": INTERVIEWER,
        "company": company or "HireMe",
        "role": role,
        "evaluatedAt": "Just now",
        "overallScore": overall,
        "isReady": ready,
        "verdictTitle": f"{'Ready' if ready else 'Not yet ready'} for {target} interviews",
        "verdictExplanation": (
            f"{INTERVIEWER['name']} scored your answers across {len(scores)} interview stages for an overall {overall}%. "
            + ("You communicated clearly and backed up your points — keep it up."
               if ready else
               f"Aim for {READY_THRESHOLD}%+ by giving specific examples, explaining your own role, and quantifying results.")
        ),
        "scoreBreakdown": breakdown,
        "keyStrengths": strengths or ["Completed every stage of the interview"],
        "areasForImprovement": improvements or ["Keep practising with new roles to stay sharp"],
        "skillMatrixComparison": matrix,
        "transcript": [
            {"stage": t.get("stage"), "question": t.get("question", ""), "answer": t.get("answer", ""), "score": t.get("score")}
            for t in transcript if t.get("score") is not None
        ],
    }
