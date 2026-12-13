"""Orchestrates student skill-analysis sessions (interests → resume → assessment → report)."""
import asyncio
import copy
import random
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.services.ai_assessment_service import (
    evaluate_assessment,
    generate_assessment,
)
from app.services.coding_sandbox import evaluate_coding_submission
from app.agents.interview_agent import build_grounding
from app.services.proctoring_policy import integrity
from app.services.llm_usage import usage_report
from app.services.evaluation_service import build_detailed_report, compute_weighted_score
from app.services.ranking_service import classify_opportunities_by_assessment
from app.config import settings
from app.services.skill_profile_service import enrich_report_with_learning, sync_profile_from_report
from app.services.skills_graph import suggest_learning_path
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
        item.pop("explanation", None)  # would give the answer away
        item.pop("bank_id", None)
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


async def _assemble_assessment(skills: List[str], role: str, context: str,
                               focus: Optional[List[dict]] = None, profile: Optional[dict] = None) -> dict:
    """Shared studio format for the skill and job studios.

    Quiz: Question Agent (bank first, one LLM call only for gaps). Coding: Coding Agent (level-matched
    problems from the bank, graded by the sandbox). Interview seeds come from generate_assessment.
    """
    from app.agents.coding_agent import select_problems
    from app.agents.question_agent import build_quiz
    from app.database import get_database

    base = generate_assessment(skills, role, job_description=context)
    focus = focus or [{"skill": s, "level": "Intermediate"} for s in skills]

    quiz = await build_quiz(await get_database(), focus)
    base["mcq"] = quiz["questions"]
    base["quiz_stats"] = quiz["stats"]
    base["coding"] = select_problems(focus, profile)

    base["focus_skills"] = skills
    base["total_questions"] = len(base.get("mcq", [])) + len(base.get("coding", [])) + 3
    return base


async def build_personalized_assessment(interests: List[str], resume_skills: List[str],
                                        focus: Optional[List[dict]] = None,
                                        profile: Optional[dict] = None) -> dict:
    skills = _derive_skills(interests, resume_skills)
    role = interests[0] if interests else "Software Engineer"
    return await _assemble_assessment(skills, role, "Interests: " + ", ".join(interests), focus, profile)


JOB_QUIZ_SIZE = 10
JD_SHARE = 0.6           # J3: 60% of the questions and marks from the job description, 40% from the resume


async def build_job_assessment(job: dict, resume_skills: List[str], match: Optional[dict] = None,
                               profile: Optional[dict] = None) -> dict:
    """The job studio's rounds, planned 60/40 from the job description and the resume (J3).

    Without a match (older applications) the job's skills are tested at medium difficulty as before.
    """
    job = job or {}
    required = [s for s in job.get("required_skills") or [] if s]
    skills = list(dict.fromkeys(required + [s for s in resume_skills if s]))[:12] or ["Python", "Problem Solving"]
    role = job.get("title") or "Software Engineer"
    context = f"Role: {role}. {job.get('description', '')}"
    if not match:
        return await _assemble_assessment(skills, role, context)

    from app.agents.coding_agent import select_problems
    from app.agents.job_match_agent import plan_focus
    from app.agents.question_agent import build_quiz
    from app.database import get_database

    plan = plan_focus(match, JOB_QUIZ_SIZE)
    side_of = {s["skill"]: s["side"] for s in plan["slots"]}
    base = generate_assessment(skills, role, job_description=context)
    quiz = await build_quiz(await get_database(), plan["focus"], size=JOB_QUIZ_SIZE,
                            slots=[(s["skill"], s["difficulty"], s["count"]) for s in plan["slots"]])
    for q in quiz["questions"]:
        q["side"] = side_of.get(q.get("skill"), "job")
    base["mcq"] = quiz["questions"]
    base["quiz_stats"] = quiz["stats"]
    job_first = [f["skill"] for f in plan["focus"] if f["side"] == "job"]
    resume_first = [f["skill"] for f in plan["focus"] if f["side"] == "resume"]
    base["coding"] = select_problems(plan["focus"], profile, per_problem=[job_first, resume_first])
    for n, c in enumerate(base["coding"]):
        c["side"] = "job" if n == 0 or len(base["coding"]) == 1 else "resume"
    base["focus_skills"] = [f["skill"] for f in plan["focus"]]
    base["plan"] = {"split": plan["split"], "slots": plan["slots"], "jd_share": JD_SHARE}
    base["total_questions"] = len(base["mcq"]) + len(base["coding"]) + 3
    return base


def weighted_by_side(items: list[dict], value) -> Optional[float]:
    """J3: the section score with job-description items worth 60% and resume items 40% (when both exist)."""
    job = [value(i) for i in items if i.get("side") == "job"]
    resume = [value(i) for i in items if i.get("side") == "resume"]
    if not job or not resume:
        return None
    return round(JD_SHARE * (sum(job) / len(job)) + (1 - JD_SHARE) * (sum(resume) / len(resume)))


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
                "skill": q.get("skill", ""),
                "side": q.get("side", ""),
                "title": q.get("title", ""),
                "question": q.get("question", ""),
                "score": result["score"],
                "feedback": result["feedback"],
                "static_analysis": result.get("static_analysis"),
                "hidden_tests_passed": f"{result.get('passed', 0)}/{result.get('total', 0)}",
            }
        )
    section_score = round(sum(scores) / len(scores)) if scores else 0
    weighted = weighted_by_side(details, lambda d: d["score"])
    return (weighted if weighted is not None else section_score), details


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
                    "stage_label": next((st["label"] for st in interviewer.STAGES if st["id"] == turn.get("stage")), ""),
                    "strengths": turn.get("strengths", []),
                    "improvements": turn.get("improvements", []),
                    "scored_by": turn.get("scored_by", ""),
                    "grounded_on": turn.get("grounded_on", ""),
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

    side = {q["id"]: q.get("side") for q in assessment.get("mcq") or []}
    for d in report["details"]["mcq"]:
        if side.get(d["id"]):
            d["side"] = side[d["id"]]
    mcq_weighted = weighted_by_side(report["details"]["mcq"], lambda d: 100 if d["correct"] else 0)
    if mcq_weighted is not None:
        report["section_scores"]["mcq"] = mcq_weighted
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


async def next_job_interview_turn(app: dict, job: Optional[dict], answer_text: str = "") -> Dict[str, Any]:
    """J4: the job interview, with the P1 interviewer (reads each answer, follows up, redirects) and
    requirements 60% from the job description and 40% from the resume (coverage.build_job)."""
    from app.agents import coverage
    from app.services import practice_interviewer

    job = job or {}
    match = app.get("resume_analysis") or {}
    profile = app.get("resume_profile") or {}
    state = app.get("interview_state")
    if not state or not match.get("groups"):
        if not match.get("groups"):
            return await next_interview_turn(app, answer_text)  # an application from before J2
        state = {"version": 1, "mode": "job", "followups": 0,
                 "requirements": coverage.build_job(match, job.get("jd"), profile,
                                                    hiring_need=job.get("hiring_need", ""),
                                                    company=app.get("company_name", ""))}
    transcript = list(app.get("interview_transcript") or [])
    skills = list(dict.fromkeys([*(app.get("assessment") or {}).get("focus_skills", []), *match.get("matched_skills", [])]))
    turn, state = await practice_interviewer.next_turn(
        transcript, state, answer_text.strip(),
        candidate_name=(app.get("profile") or {}).get("name", ""),
        role=app.get("job_title") or job.get("title") or "the role",
        company=app.get("company_name", ""),
        profile=profile, skills=skills,
    )
    app["interview_transcript"] = transcript
    app["interview_state"] = state
    app["interview_index"] = sum(1 for t in transcript if t.get("score") is not None) + (0 if turn["completed"] else 1)
    return turn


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
        grounding=build_grounding(session.get("resume_profile") or session.get("profile"), session.get("focus_skills"),
                                  assessment.get("focus_skills") or session.get("resume_skills")),
    )
    session["interview_transcript"] = transcript
    session["interview_index"] = sum(1 for t in transcript if t.get("score") is not None) + (0 if turn["completed"] else 1)
    return turn


async def next_practice_turn(session: dict, answer_text: str = "") -> Dict[str, Any]:
    """P1: one turn of the Skill Analyser's practice interview (a real conversation, see practice_interviewer)."""
    from app.services import practice_interviewer

    assessment = session.get("assessment") or {}
    profile = session.get("profile") or {}
    interests = session.get("interests") or []
    transcript = list(session.get("interview_transcript") or [])
    focus = [f if isinstance(f, dict) else {"skill": str(f)}
             for f in (assessment.get("focus_skills") or session.get("focus_skills") or []) if f]
    turn, state = await practice_interviewer.next_turn(
        transcript,
        session.get("interview_state"),
        answer_text.strip(),
        candidate_name=session.get("student_name") or profile.get("name") or "",
        role=interests[0] if interests else "Software Engineer",
        profile=session.get("resume_profile") or profile,
        focus=focus,
        skills=[f["skill"] for f in focus if f.get("skill")] or session.get("resume_skills") or [],
    )
    session["interview_transcript"] = transcript
    session["interview_state"] = state
    session["interview_index"] = sum(1 for t in transcript if t.get("score") is not None) + (0 if turn["completed"] else 1)
    return turn


async def _coaching(session: dict) -> dict:
    """P2: Communication coaching for a practice interview, compared with the student's last session."""
    from app.agents import coaching_agent
    from app.database import get_database

    previous = None
    try:
        db = await get_database()
        earlier = await db.skill_analysis_sessions.find({"student_id": session.get("student_id")}).to_list(length=50)
        done = [d for d in earlier if d.get("_id") != session.get("_id")
                and ((d.get("report") or {}).get("coaching") or {}).get("summary")]
        if done:
            done.sort(key=lambda d: d.get("updated_at") or d.get("created_at") or "")
            previous = done[-1]["report"]["coaching"]["summary"]
    except Exception:  # noqa: BLE001 - progress is a nice-to-have
        previous = None
    transcript = session.get("interview_transcript") or []
    coaching = coaching_agent.build(transcript, session.get("coaching_gaze"), previous)
    if coaching:
        coaching["grammar"] = await coaching_agent.grammar([a["answer"] for a in coaching["per_answer"]])
    return coaching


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
        session.get("student_name", "Employee"),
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
    report["integrity"] = integrity(session.get("proctoring"))
    if session.get("interview_state"):
        report["coaching"] = await _coaching(session)
    if (session.get("interview_state") or {}).get("requirements"):
        from app.agents import coverage
        report["interview_coverage"] = coverage.summary(session["interview_state"]["requirements"])
    report["ai_usage"] = usage_report(session.get("llm_usage"), assessment.get("quiz_stats"))
    report = enrich_report_with_learning(report, session, settings.ELIGIBILITY_THRESHOLD)
    await sync_profile_from_report(session.get("student_id", ""), report, str(session.get("_id", "")))
    return report
