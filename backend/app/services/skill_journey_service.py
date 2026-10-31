"""Orchestrates student skill-analysis sessions (interests → resume → assessment → report)."""
import asyncio
import copy
import random
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.services.ai_assessment_service import (
    evaluate_assessment,
    generate_assessment,
    evaluate_llm_interview_response,
)
from app.services.coding_sandbox import evaluate_coding_submission
from app.services.evaluation_service import build_detailed_report, compute_weighted_score
from app.services.ranking_service import classify_opportunities_by_assessment
from app.config import settings
from app.services.skill_profile_service import enrich_report_with_learning, sync_profile_from_report
from app.services.skills_graph import suggest_learning_path
from app.services.llm_service import call_llm_json
from app.services import interviewer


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


# Problems the Python sandbox has hidden tests for (see coding_sandbox._hidden_tests_for).
SANDBOX_CODING_PROBLEMS = [
    {
        "id": "code_1",
        "question": "Write a function `two_sum(nums, target)` that returns indices of two numbers adding to target.",
        "hint": "Use a hash map to store seen values.",
        "test_cases": [{"input": "[2,7,11,15], 9", "expected": "[0,1]"}],
        "starter_code": (
            "def two_sum(nums, target):\n"
            "    # Return indices of two numbers that add up to target\n"
            "    pass\n"
        ),
    },
    {
        "id": "code_2",
        "question": "Implement `is_palindrome(s)` returning True if string reads same forwards and backwards.",
        "hint": "Compare characters from both ends.",
        "test_cases": [{"input": "'racecar'", "expected": "True"}],
        "starter_code": (
            "def is_palindrome(s):\n"
            "    # Return True if s is a palindrome\n"
            "    pass\n"
        ),
    },
]


async def _assemble_assessment(skills: List[str], role: str, context: str) -> dict:
    """Shared studio format: bank + LLM MCQs, sandbox-graded coding, adaptive interview seeds."""
    base = generate_assessment(skills, role, job_description=context)

    llm = await call_llm_json(
        "Generate 3 multiple-choice technical questions as JSON: "
        '{"questions":[{"id":"llm_mcq_1","question":"","options":["","","",""],"correct_index":0,"skill":""}]} '
        f"Focus skills: {', '.join(skills[:4])}. Context: {context[:400]}."
    )
    if llm and llm.get("questions"):
        for q in llm["questions"][:3]:
            q.setdefault("id", f"llm_{random.randint(1000,9999)}")
            base["mcq"].append(q)

    base["coding"] = []
    for item in SANDBOX_CODING_PROBLEMS:
        problem = copy.deepcopy(item)
        problem["runner_id"] = problem["id"]
        problem["language"] = "python"
        problem["skill"] = skills[0] if skills else "Python"
        base["coding"].append(problem)

    base["focus_skills"] = skills
    base["total_questions"] = len(base.get("mcq", [])) + len(base.get("coding", [])) + 3
    return base


async def build_personalized_assessment(interests: List[str], resume_skills: List[str]) -> dict:
    skills = _derive_skills(interests, resume_skills)
    role = interests[0] if interests else "Software Engineer"
    return await _assemble_assessment(skills, role, "Interests: " + ", ".join(interests))


async def build_job_assessment(job: dict, resume_skills: List[str]) -> dict:
    """Same studio format as the skill-analysis journey, focused on a posted job's requirements."""
    job = job or {}
    required = [s for s in job.get("required_skills") or [] if s]
    skills = list(dict.fromkeys(required + [s for s in resume_skills if s]))[:12] or ["Python", "Problem Solving"]
    role = job.get("title") or "Software Engineer"
    context = f"Role: {role}. {job.get('description', '')}"
    return await _assemble_assessment(skills, role, context)


async def score_coding_section(assessment: dict, coding_answers: dict) -> tuple:
    details = []
    scores = []
    for q in assessment.get("coding", []):
        qid = q["id"]
        code = coding_answers.get(qid, "")
        result = await asyncio.to_thread(
            evaluate_coding_submission, q.get("runner_id", qid), code, q.get("language", "python")
        )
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


def _interview_from_transcript(transcript: list) -> tuple:
    details = []
    scores = []
    for turn in transcript or []:
        if turn.get("score") is not None:
            scores.append(turn["score"])
            details.append(
                {
                    "id": f"iv_{len(details)+1}",
                    "stage": turn.get("stage", ""),
                    "question": turn.get("question", ""),
                    "answer": turn.get("answer", ""),
                    "score": turn["score"],
                    "feedback": ", ".join(turn.get("strengths", [])[:1]) or "Review response depth",
                }
            )
    return (round(sum(scores) / len(scores)) if scores else None), details


async def score_job_assessment(assessment: dict, answers: dict, transcript: Optional[list] = None) -> dict:
    """Score a job assessment the way the studio does: sandbox coding, adaptive interview, rubric weights."""
    report = evaluate_assessment(assessment, answers)
    coding_score, coding_details = await score_coding_section(assessment, answers.get("coding", {}))
    interview_score, interview_details = _interview_from_transcript(transcript)
    if interview_score is None:
        interview_score = report["section_scores"]["interview"]
        interview_details = report["details"]["interview"]

    section_scores = {
        "mcq": report["section_scores"]["mcq"],
        "coding": coding_score,
        "interview": interview_score,
    }
    overall = compute_weighted_score(section_scores)
    threshold = settings.ELIGIBILITY_THRESHOLD
    eligible = overall >= threshold

    strengths, improvements = [], []
    for key, good, bad in (
        ("mcq", "Strong theoretical knowledge in core skills", "Review fundamental concepts via MCQ practice"),
        ("coding", "Solid coding problem-solving approach", "Practice coding challenges on platforms like LeetCode"),
        ("interview", "Clear communication of technical experience", "Prepare STAR-format answers for behavioral questions"),
    ):
        (strengths if section_scores[key] >= 70 else improvements).append(good if section_scores[key] >= 70 else bad)

    report.update({
        "overall_score": overall,
        "eligible": eligible,
        "eligibility_threshold": threshold,
        "section_scores": section_scores,
        "details": {"mcq": report["details"]["mcq"], "coding": coding_details, "interview": interview_details},
        "strengths": strengths,
        "improvements": improvements,
        "recommendation": (
            "Candidate meets job requirements. Recommended for company application."
            if eligible
            else "Candidate needs improvement before applying. Focus on skill gaps identified."
        ),
        "performance_summary": (
            f"Scored {overall}% overall (MCQ: {section_scores['mcq']}%, Coding: {coding_score}%, "
            f"Interview: {interview_score}%). "
            + ("Eligible to apply." if eligible else f"Not yet eligible — minimum {threshold}% required.")
        ),
    })
    return report


async def next_interview_turn(session: dict, answer_text: str = "") -> Dict[str, Any]:
    """Run one turn with Aria, the shared HireMe interviewer (skill studio and job studio)."""
    assessment = session.get("assessment") or {}
    profile = session.get("profile") or {}
    interests = session.get("interests") or []
    transcript = list(session.get("interview_transcript") or [])
    turn = await interviewer.next_turn(
        transcript,
        answer_text.strip(),
        candidate_name=session.get("student_name") or profile.get("name") or "",
        role=session.get("job_title") or (interests[0] if interests else "Software Engineer"),
        company=session.get("company_name", ""),
        skills=assessment.get("focus_skills") or session.get("resume_skills") or [],
        evaluate=evaluate_llm_interview_response,
    )
    session["interview_transcript"] = transcript
    session["interview_index"] = sum(1 for t in transcript if t.get("score") is not None) + (0 if turn["completed"] else 1)
    return turn


async def finalize_session(session: dict, jobs: List[dict]) -> dict:
    assessment = session.get("assessment") or {}
    answers = session.get("answers") or {}

    mcq_report = evaluate_assessment(assessment, answers)
    coding_score, coding_details = await score_coding_section(assessment, answers.get("coding", {}))

    interview_score, interview_details = _interview_from_transcript(session.get("interview_transcript", []))
    if interview_score is None:
        interview_score = mcq_report["section_scores"]["interview"]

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
    opportunities = await asyncio.to_thread(
        classify_opportunities_by_assessment,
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
