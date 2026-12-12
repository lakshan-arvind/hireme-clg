import random
from typing import List, Optional
from app.services.llm_service import call_llm

CODING_TEMPLATES = {
    "Python": [
        {
            "question": "Write a function `two_sum(nums, target)` that returns indices of two numbers adding to target.",
            "hint": "Use a hash map to store seen values.",
            "test_cases": [{"input": "[2,7,11,15], 9", "expected": "[0,1]"}],
        },
        {
            "question": "Implement `is_palindrome(s)` returning True if string reads same forwards and backwards.",
            "hint": "Compare characters from both ends.",
            "test_cases": [{"input": "'racecar'", "expected": "True"}],
        },
    ],
    "JavaScript": [
        {
            "question": "Write `flatten(arr)` to flatten a nested array one level deep.",
            "hint": "Use Array.flat() or reduce.",
            "test_cases": [{"input": "[[1,2],[3,4]]", "expected": "[1,2,3,4]"}],
        }
    ],
    "default": [
        {
            "question": "Write a function to reverse a linked list.",
            "hint": "Use three pointers: prev, curr, next.",
            "test_cases": [{"input": "1->2->3", "expected": "3->2->1"}],
        }
    ],
}

MCQ_BANK = {
    "Python": [
        {"q": "What is the output of `print(type([]))`?", "options": ["<class 'list'>", "<class 'tuple'>", "<class 'dict'>", "<class 'set'>"], "answer": 0},
        {"q": "Which keyword defines a function in Python?", "options": ["func", "def", "function", "lambda only"], "answer": 1},
        {"q": "What does `*args` capture in a function?", "options": ["Keyword args", "Variable positional args", "Global vars", "Class attrs"], "answer": 1},
    ],
    "React": [
        {"q": "Which hook manages component state?", "options": ["useEffect", "useState", "useMemo", "useRef"], "answer": 1},
        {"q": "JSX stands for?", "options": ["JavaScript XML", "JSON XML", "Java Syntax Extension", "None"], "answer": 0},
    ],
    "Machine Learning": [
        {"q": "Overfitting means?", "options": ["Model fits training data too well", "Under-trained model", "High bias only", "Data leakage only"], "answer": 0},
        {"q": "Cross-validation is used to?", "options": ["Increase dataset size", "Estimate model generalization", "Reduce features", "Speed up training"], "answer": 1},
    ],
    "default": [
        {"q": "REST APIs typically use which protocol?", "options": ["FTP", "HTTP/HTTPS", "SMTP", "SSH"], "answer": 1},
        {"q": "JWT tokens are commonly used for?", "options": ["File storage", "Authentication", "DNS", "Caching only"], "answer": 1},
        {"q": "MongoDB is a type of?", "options": ["Relational DB", "Document DB", "Graph DB only", "Time-series only"], "answer": 1},
    ],
}

INTERVIEW_QUESTIONS = [
    "Explain a recent project where you applied {skill}. What challenges did you face?",
    "How would you design a scalable system for {skill}-based applications?",
    "Describe your experience with {skill} and how it relates to this {role} role.",
    "What best practices do you follow when working with {skill}?",
]


def _normalize_skill(skill: str) -> str:
    return skill.strip().lower()


def analyze_resume_vs_job(
    resume_skills: List[str],
    declared_skills: List[str],
    job_skills: List[str],
    job_description: str = "",
) -> dict:
    all_skills = {_normalize_skill(s) for s in resume_skills + declared_skills}
    required = [s.strip() for s in job_skills if s.strip()]
    if not required:
        required = ["Python", "Communication", "Problem Solving"]

    matched = []
    missing = []
    for req in required:
        req_lower = _normalize_skill(req)
        if any(req_lower in us or us in req_lower for us in all_skills):
            matched.append(req)
        else:
            missing.append(req)

    match_pct = round((len(matched) / len(required)) * 100) if required else 70
    verdict = "Strong Match" if match_pct >= 80 else "Moderate Match" if match_pct >= 60 else "Needs Improvement"

    return {
        "match_percentage": match_pct,
        "match_verdict": verdict,
        "matched_skills": matched,
        "missing_skills": missing,
        "resume_skills": list(resume_skills),
        "declared_skills": list(declared_skills),
    }


def generate_assessment(skills: List[str], job_title: str, job_description: str = "") -> dict:
    primary_skill = skills[0] if skills else "Python"
    skill_key = next((k for k in MCQ_BANK if k.lower() in primary_skill.lower()), "default")
    coding_key = next((k for k in CODING_TEMPLATES if k.lower() in primary_skill.lower()), "default")

    mcq_pool = MCQ_BANK.get(skill_key, MCQ_BANK["default"])
    mcqs = []
    for i, item in enumerate(random.sample(mcq_pool, min(3, len(mcq_pool)))):
        mcqs.append({
            "id": f"mcq_{i+1}",
            "question": item["q"],
            "options": item["options"],
            "correct_index": item["answer"],
            "skill": primary_skill,
        })

    coding_pool = CODING_TEMPLATES.get(coding_key, CODING_TEMPLATES["default"])
    coding = []
    for i, item in enumerate(coding_pool[:2]):
        coding.append({
            "id": f"code_{i+1}",
            "question": item["question"],
            "hint": item["hint"],
            "test_cases": item["test_cases"],
            "skill": primary_skill,
            "starter_code": "def solution():\n    # Write your solution here\n    pass\n",
        })

    interview = []
    for i, skill in enumerate(skills[:3] or [primary_skill]):
        template = INTERVIEW_QUESTIONS[i % len(INTERVIEW_QUESTIONS)]
        interview.append({
            "id": f"iv_{i+1}",
            "question": template.format(skill=skill, role=job_title),
            "skill": skill,
            "type": "behavioral_technical",
        })

    return {
        "mcq": mcqs,
        "coding": coding,
        "interview": interview,
        "total_questions": len(mcqs) + len(coding) + len(interview),
    }


def _score_mcq(questions: list, answers: dict) -> tuple:
    correct = 0
    total = len(questions)
    details = []
    for q in questions:
        ans = answers.get(q["id"])
        is_correct = ans is not None and int(ans) == q["correct_index"]
        if is_correct:
            correct += 1
        details.append({
            "id": q["id"],
            "question": q["question"],
            "correct": is_correct,
            "your_answer": ans,
            "correct_answer": q["correct_index"],
            "skill": q.get("skill", ""),
            "difficulty": q.get("difficulty", ""),
        })
    score = round((correct / total) * 100) if total else 0
    return score, details


def _score_coding(questions: list, answers: dict) -> tuple:
    total = len(questions)
    if not total:
        return 0, []
    details = []
    earned = 0
    for q in questions:
        code = (answers.get(q["id"]) or "").strip()
        length_score = min(len(code) / 50, 1.0)
        keyword_hits = sum(1 for kw in ["def", "return", "for", "if", "function", "class"] if kw in code.lower())
        q_score = round((length_score * 0.6 + min(keyword_hits / 3, 1) * 0.4) * 100)
        if len(code) > 20:
            earned += q_score / 100
        details.append({
            "id": q["id"],
            "question": q["question"],
            "score": q_score,
            "feedback": "Good attempt" if q_score >= 60 else "Consider adding more complete logic",
        })
    score = round((earned / total) * 100)
    return score, details


def _score_interview(questions: list, answers: dict) -> tuple:
    total = len(questions)
    if not total:
        return 0, []
    details = []
    earned = 0
    for q in questions:
        text = (answers.get(q["id"]) or "").strip()
        word_count = len(text.split())
        q_score = min(100, 30 + word_count * 3 + (10 if any(k in text.lower() for k in ["project", "experience", "built", "designed"]) else 0))
        earned += q_score / 100
        details.append({
            "id": q["id"],
            "question": q["question"],
            "score": q_score,
            "feedback": "Detailed response" if q_score >= 70 else "Expand with specific examples",
        })
    score = round((earned / total) * 100)
    return score, details


def evaluate_assessment(assessment: dict, answers: dict) -> dict:
    mcq_score, mcq_details = _score_mcq(assessment.get("mcq", []), answers.get("mcq", {}))
    coding_score, coding_details = _score_coding(assessment.get("coding", []), answers.get("coding", {}))
    interview_score, interview_details = _score_interview(assessment.get("interview", []), answers.get("interview", {}))

    overall = round(mcq_score * 0.35 + coding_score * 0.35 + interview_score * 0.30)
    eligible = overall >= 65

    strengths = []
    improvements = []
    if mcq_score >= 70:
        strengths.append("Strong theoretical knowledge in core skills")
    else:
        improvements.append("Review fundamental concepts via MCQ practice")
    if coding_score >= 70:
        strengths.append("Solid coding problem-solving approach")
    else:
        improvements.append("Practice coding challenges on platforms like LeetCode")
    if interview_score >= 70:
        strengths.append("Clear communication of technical experience")
    else:
        improvements.append("Prepare STAR-format answers for behavioral questions")

    return {
        "overall_score": overall,
        "eligible": eligible,
        "eligibility_threshold": 65,
        "section_scores": {
            "mcq": mcq_score,
            "coding": coding_score,
            "interview": interview_score,
        },
        "details": {
            "mcq": mcq_details,
            "coding": coding_details,
            "interview": interview_details,
        },
        "strengths": strengths,
        "improvements": improvements,
        "recommendation": (
            "Candidate meets job requirements. Recommended for company application."
            if eligible
            else "Candidate needs improvement before applying. Focus on skill gaps identified."
        ),
        "performance_summary": (
            f"Scored {overall}% overall (MCQ: {mcq_score}%, Coding: {coding_score}%, Interview: {interview_score}%). "
            + ("Eligible to apply." if eligible else "Not yet eligible — minimum 65% required.")
        ),
    }


async def generate_ai_learning_summary(report: dict, job_title: str, student_name: str) -> str:
    gaps = report.get("skill_gaps") or []
    gap_lines = ", ".join(f"{g.get('skill')} (−{g.get('gap')}%)" for g in gaps[:5])
    prompt = (
        f"You are a career coach. Student {student_name} completed a job assessment for {job_title}. "
        f"Overall score: {report.get('overall_score')}%. "
        f"Section scores: {report.get('section_scores')}. "
        f"Top skill gaps: {gap_lines or 'none listed'}. "
        "Write 4-6 short paragraphs in plain language: (1) overall verdict, "
        "(2) what they did well, (3) what to learn next with specific topics, "
        "(4) how gaps affect this role, (5) a simple weekly study plan. "
        "Use bullet lines where helpful. No markdown headers."
    )
    llm_text = await call_llm(prompt, purpose="report.learning_summary")
    if llm_text:
        return llm_text
    strengths = "; ".join(report.get("strengths") or [])
    improve = "; ".join(report.get("improvements") or [])
    return (
        f"{student_name}, you scored {report.get('overall_score')}% for {job_title}. "
        f"Strengths: {strengths}. Focus areas: {improve}. "
        f"Priority skills to study: {gap_lines or 'review section scores and practice weak areas'}."
    )


async def generate_ai_performance_narrative(report: dict, job_title: str, student_name: str) -> str:
    prompt = (
        f"Write a brief 3-sentence performance summary for {student_name} applying for {job_title}. "
        f"Overall score: {report['overall_score']}%. "
        f"Strengths: {', '.join(report['strengths'])}. "
        f"Areas to improve: {', '.join(report['improvements'])}."
    )
    llm_text = await call_llm(prompt, purpose="report.performance_narrative")
    return llm_text or report["performance_summary"]


async def generate_llm_skill_gap_analysis(
    student_skills: List[str],
    target_role: str,
    job_skills: List[str],
    job_description: str = "",
) -> Optional[dict]:
    prompt = (
        f"Analyze skill gaps for a candidate targeting '{target_role}'.\n"
        f"Student skills: {', '.join(student_skills) or 'None listed'}\n"
        f"Required job skills: {', '.join(job_skills) or 'General software engineering'}\n"
        f"Job description excerpt: {job_description[:500]}\n\n"
        "Return JSON with keys: match_score (0-100), missing_skills (array), "
        "weak_skills (array), strong_skills (array), recommendation (string)."
    )
    from app.services.llm_service import call_llm_json
    return await call_llm_json(prompt, purpose="skill_gap")


async def generate_llm_interview_question(
    interview_type: str,
    domain: str,
    previous_question: str = "",
) -> Optional[str]:
    prompt = (
        f"Generate one {interview_type} interview question for a {domain} role. "
        "Be specific and practical. One paragraph only."
    )
    if previous_question:
        prompt += f"\nPrevious question was: {previous_question}\nAsk a different follow-up."
    return await call_llm(prompt, purpose="interview.question_legacy")


async def evaluate_llm_interview_response(question: str, response_text: str) -> Optional[dict]:
    prompt = (
        f"Interview question: {question}\n"
        f"Candidate answer: {response_text}\n\n"
        "Evaluate and return JSON with: technical_accuracy_score (0-100), fluency_score (0-100), "
        "overall_score (0-100), strengths (array), improvements (array), next_question (string)."
    )
    from app.services.llm_service import call_llm_json
    return await call_llm_json(prompt, purpose="interview.score")


async def generate_llm_career_guidance(skills: List[str], degree: str = "") -> Optional[dict]:
    prompt = (
        f"Student degree: {degree or 'Computer Science'}\n"
        f"Skills: {', '.join(skills) or 'Python, React'}\n"
        "Suggest 2 career paths. Return JSON: {{ recommended_paths: ["
        "{{ role, demand, avg_salary, key_skills }}] }}"
    )
    from app.services.llm_service import call_llm_json
    return await call_llm_json(prompt, purpose="career_guidance")


async def enhance_resume_analysis_with_llm(
    resume_text: str,
    rule_based: dict,
    job_title: str,
) -> Optional[str]:
    excerpt = resume_text[:2000]
    prompt = (
        f"Summarize this resume for a {job_title} role in 3 sentences. "
        f"Matched skills: {rule_based.get('matched_skills', [])}. "
        f"Missing skills: {rule_based.get('missing_skills', [])}.\n"
        f"Resume excerpt:\n{excerpt}"
    )
    return await call_llm(prompt, purpose="resume.enhance")
