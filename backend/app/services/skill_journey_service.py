"""Orchestrates student skill-analysis sessions (interests → resume → assessment → report)."""
import copy
import random
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.services.ai_assessment_service import (
    evaluate_assessment,
    generate_assessment,
    evaluate_llm_interview_response,
    generate_llm_interview_question,
)
from app.services.coding_sandbox import evaluate_coding_submission
from app.services.evaluation_service import build_detailed_report, compute_weighted_score
from app.services.ranking_service import classify_opportunities_by_assessment
from app.config import settings
from app.services.skill_profile_service import enrich_report_with_learning, sync_profile_from_report
from app.services.skills_graph import suggest_learning_path
from app.services.llm_service import call_llm_json


INTEREST_PRESETS = [
    "Artificial Intelligence / ML",
    "Full-Stack Web Development",
    "Cloud & DevOps",
    "Data Science & Analytics",
    "Cybersecurity",
    "Mobile Development",
    "Product Management",
    "Open Source & Research",
]


def new_session_doc(student_id: str, student_name: str) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    return {
        "student_id": student_id,
        "student_name": student_name,
        "status": "started",
        "step": "interests",
        "interests": [],
        "target_roles": [],
        "resume_skills": [],
        "resume_analysis": None,
        "assessment": None,
        "answers": {"mcq": {}, "coding": {}, "interview": {}},
        "interview_transcript": [],
        "interview_index": 0,
        "section_results": {},
        "report": None,
        "created_at": now,
        "updated_at": now,
    }


def strip_hidden_assessment(assessment: dict) -> dict:
    pub = copy.deepcopy(assessment)
    for item in pub.get("coding", []):
        item.pop("hidden_tests", None)
        item.pop("runner_id", None)
    for item in pub.get("mcq", []):
        item.pop("correct_index", None)
    return pub


def _derive_skills(interests: List[str], resume_skills: List[str]) -> List[str]:
    skills = list(dict.fromkeys([s.strip() for s in resume_skills if s.strip()]))
    mapping = {
        "artificial intelligence": ["Python", "Machine Learning", "PyTorch"],
        "machine learning": ["Python", "Machine Learning", "Statistics"],
        "full-stack": ["React", "JavaScript", "Node.js", "SQL"],
        "web": ["React", "JavaScript", "HTML", "CSS"],
        "cloud": ["Docker", "AWS", "Kubernetes"],
        "devops": ["Docker", "CI/CD", "Linux"],
        "data science": ["Python", "SQL", "Statistics"],
        "cybersecurity": ["Networking", "Linux", "Security"],
        "mobile": ["React Native", "JavaScript"],
    }
    for interest in interests:
        low = interest.lower()
        for key, vals in mapping.items():
            if key in low:
                for v in vals:
                    if v not in skills:
                        skills.append(v)
    return skills[:12] or ["Python", "Problem Solving", "Communication"]


async def build_personalized_assessment(interests: List[str], resume_skills: List[str]) -> dict:
    skills = _derive_skills(interests, resume_skills)
    primary = skills[0]
    role = interests[0] if interests else "Software Engineer"
    base = generate_assessment(skills, role, job_description=" ".join(interests))

    llm = await call_llm_json(
        "Generate 3 multiple-choice technical questions as JSON: "
        '{"questions":[{"id":"llm_mcq_1","question":"","options":["","","",""],"correct_index":0,"skill":""}]} '
        f"Focus skills: {', '.join(skills[:4])}. Interests: {', '.join(interests)}."
    )
    if llm and llm.get("questions"):
        for q in llm["questions"][:3]:
            q.setdefault("id", f"llm_{random.randint(1000,9999)}")
            base["mcq"].append(q)

    for i, item in enumerate(base.get("coding", [])):
        item["runner_id"] = item.get("id", f"code_{i+1}")
        item["language"] = "python"
        if "two_sum" in item.get("question", ""):
            item["starter_code"] = (
                "def two_sum(nums, target):\n"
                "    # Return indices of two numbers that add up to target\n"
                "    pass\n"
            )
        elif "palindrome" in item.get("question", "").lower():
            item["starter_code"] = (
                "def is_palindrome(s):\n"
                "    # Return True if s is a palindrome\n"
                "    pass\n"
            )
        else:
            item["starter_code"] = "# Write your solution here\npass\n"

    base["focus_skills"] = skills
    base["total_questions"] = len(base.get("mcq", [])) + len(base.get("coding", [])) + 3
    return base


async def score_coding_section(assessment: dict, coding_answers: dict) -> tuple:
    details = []
    scores = []
    for q in assessment.get("coding", []):
        qid = q["id"]
        code = coding_answers.get(qid, "")
        result = evaluate_coding_submission(q.get("runner_id", qid), code, q.get("language", "python"))
        scores.append(result["score"])
        details.append(
            {
                "id": qid,
                "question": q.get("question", ""),
                "score": result["score"],
                "feedback": result["feedback"],
                "static_analysis": result.get("static_analysis"),
                "hidden_tests_passed": f"{result.get('passed', 0)}/{result.get('total', 0)}",
            }
        )
    section_score = round(sum(scores) / len(scores)) if scores else 0
    return section_score, details


async def _pick_question(interview_qs: list, skills: List[str], turn_index: int) -> str:
    if turn_index < len(interview_qs):
        return interview_qs[turn_index]["question"]
    domain = skills[0] if skills else "software engineering"
    generated = await generate_llm_interview_question("technical", domain)
    return generated or f"How would you apply {domain} to solve a real-world problem?"


async def next_interview_turn(session: dict, answer_text: str = "") -> Dict[str, Any]:
    assessment = session.get("assessment") or {}
    interview_qs = assessment.get("interview", [])
    transcript = list(session.get("interview_transcript") or [])
    skills = assessment.get("focus_skills") or session.get("resume_skills", [])
    total_turns = max(3, len(interview_qs) or 3)

    if not transcript:
        question = await _pick_question(interview_qs, skills, 0)
        transcript.append({"question": question, "answer": "", "score": None})
        session["interview_transcript"] = transcript
        session["interview_index"] = 1
        return {
            "question": question,
            "tts_text": question,
            "turn": 1,
            "total_turns": total_turns,
            "completed": False,
        }

    if answer_text:
        current = transcript[-1]
        eval_result = await evaluate_llm_interview_response(current.get("question", ""), answer_text)
        if eval_result:
            current["answer"] = answer_text
            current["score"] = eval_result.get("overall_score", 75)
            current["strengths"] = eval_result.get("strengths", [])
            current["improvements"] = eval_result.get("improvements", [])
            follow_up = eval_result.get("next_question")
        else:
            wc = len(answer_text.split())
            current["answer"] = answer_text
            current["score"] = min(95, 40 + wc * 2)
            follow_up = None

        answered_count = sum(1 for t in transcript if t.get("score") is not None)
        completed = answered_count >= total_turns
        next_question = ""
        if not completed:
            next_index = len(transcript)
            next_question = follow_up or await _pick_question(interview_qs, skills, next_index)
            transcript.append({"question": next_question, "answer": "", "score": None})

        session["interview_transcript"] = transcript
        session["interview_index"] = answered_count + 1
        return {
            "question": next_question,
            "tts_text": next_question or "Thank you. Generating your performance report.",
            "turn": min(answered_count + 1, total_turns),
            "total_turns": total_turns,
            "completed": completed,
            "last_score": current.get("score"),
        }

    question = transcript[-1].get("question", "")
    return {
        "question": question,
        "tts_text": question,
        "turn": len([t for t in transcript if t.get("score") is not None]) + 1,
        "total_turns": total_turns,
        "completed": False,
    }


async def finalize_session(session: dict, jobs: List[dict]) -> dict:
    assessment = session.get("assessment") or {}
    answers = session.get("answers") or {}

    mcq_report = evaluate_assessment(assessment, answers)
    coding_score, coding_details = await score_coding_section(assessment, answers.get("coding", {}))

    interview_details = []
    interview_scores = []
    for turn in session.get("interview_transcript", []):
        if turn.get("score") is not None:
            interview_scores.append(turn["score"])
            interview_details.append(
                {
                    "id": f"iv_{len(interview_details)+1}",
                    "question": turn.get("question", ""),
                    "score": turn["score"],
                    "feedback": ", ".join(turn.get("strengths", [])[:1]) or "Review response depth",
                }
            )
    interview_score = round(sum(interview_scores) / len(interview_scores)) if interview_scores else mcq_report["section_scores"]["interview"]

    section_scores = {
        "mcq": mcq_report["section_scores"]["mcq"],
        "coding": coding_score,
        "interview": interview_score,
    }
    section_details = {
        "mcq": mcq_report["details"]["mcq"],
        "coding": coding_details,
        "interview": interview_details,
    }

    skills = _derive_skills(session.get("interests", []), session.get("resume_skills", []))
    missing = mcq_report.get("improvements", [])
    learning_path = suggest_learning_path(
        [s.replace("Review fundamental concepts", "Python") for s in missing],
        limit=5,
    )

    summary = (
        f"Assessment MCQ {section_scores['mcq']}%, coding {section_scores['coding']}%, "
        f"interview {section_scores['interview']}% — skills {', '.join(skills[:5])}"
    )
    opportunities = classify_opportunities_by_assessment(
        skills,
        session.get("interests", []),
        summary,
        jobs,
        overall_score=compute_weighted_score(section_scores),
        section_scores=section_scores,
        performance_threshold=settings.ELIGIBILITY_THRESHOLD,
    )

    report = await build_detailed_report(
        session.get("student_name", "Student"),
        session.get("interests", []),
        skills,
        section_scores,
        section_details,
        mcq_report.get("strengths", []),
        mcq_report.get("improvements", []) + learning_path,
        opportunities,
    )
    report["learning_path"] = learning_path
    report["verified_skills"] = skills
    report = enrich_report_with_learning(report, session, settings.ELIGIBILITY_THRESHOLD)
    await sync_profile_from_report(session.get("student_id", ""), report, str(session.get("_id", "")))
    return report
