from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional

from app.dependencies import get_current_user
from app.services.llm_service import get_ai_status
from app.services.ai_assessment_service import (
    generate_llm_skill_gap_analysis,
    generate_llm_interview_question,
    evaluate_llm_interview_response,
    generate_llm_career_guidance,
)

router = APIRouter()


class SkillGapRequest(BaseModel):
    student_id: str
    target_role: str
    target_company: Optional[str] = None
    student_skills: List[str]


class MockInterviewRequest(BaseModel):
    student_id: str
    interview_type: str
    domain: str


class InterviewEvaluateRequest(BaseModel):
    response_text: str
    question: str = ""


@router.get("/status")
async def ai_engine_status():
    return await get_ai_status()


@router.post("/skill-gap-analysis")
async def run_skill_gap_analysis(request: SkillGapRequest, user=Depends(get_current_user)):
    llm_result = await generate_llm_skill_gap_analysis(
        request.student_skills,
        request.target_role,
        request.student_skills,
        f"Role at {request.target_company or 'target company'}",
    )
    if llm_result:
        return {
            "student_id": request.student_id,
            "target_role": request.target_role,
            "match_score": llm_result.get("match_score", 75),
            "missing_skills": llm_result.get("missing_skills", []),
            "weak_skills": llm_result.get("weak_skills", []),
            "strong_skills": llm_result.get("strong_skills", request.student_skills[:3]),
            "recommendation": llm_result.get("recommendation", "Continue skill development."),
            "ai_powered": True,
        }

    missing = [s for s in ["System Design", "Docker", "Communication"] if s not in request.student_skills]
    return {
        "student_id": request.student_id,
        "target_role": request.target_role,
        "match_score": max(40, 100 - len(missing) * 12),
        "missing_skills": missing,
        "weak_skills": missing[:1],
        "strong_skills": request.student_skills[:4] or ["Python"],
        "recommendation": f"Complete targeted training for {request.target_role} to improve eligibility.",
        "ai_powered": False,
    }


@router.post("/mock-interview/start")
async def start_mock_interview(request: MockInterviewRequest, user=Depends(get_current_user)):
    question = await generate_llm_interview_question(request.interview_type, request.domain)
    return {
        "session_id": f"iv_{request.student_id}_{request.interview_type}",
        "student_id": request.student_id,
        "interview_type": request.interview_type,
        "first_question": question or (
            f"Explain your experience with {request.domain} and how you would approach a challenging "
            f"{request.interview_type} problem in production."
        ),
        "estimated_duration_minutes": 30,
        "ai_powered": bool(question),
    }


@router.post("/mock-interview/{session_id}/evaluate")
async def evaluate_interview_response(
    session_id: str,
    body: InterviewEvaluateRequest,
    user=Depends(get_current_user),
):
    question = body.question or "Technical interview question"
    llm_result = await evaluate_llm_interview_response(question, body.response_text)
    if llm_result:
        return {
            "session_id": session_id,
            "technical_accuracy_score": llm_result.get("technical_accuracy_score", 80),
            "fluency_score": llm_result.get("fluency_score", 80),
            "overall_score": llm_result.get("overall_score", 80),
            "strengths": llm_result.get("strengths", []),
            "improvements": llm_result.get("improvements", []),
            "next_question": llm_result.get("next_question", "Tell me about a project you are proud of."),
            "ai_powered": True,
        }

    word_count = len(body.response_text.split())
    score = min(95, 40 + word_count * 2)
    return {
        "session_id": session_id,
        "technical_accuracy_score": score,
        "fluency_score": max(60, score - 5),
        "overall_score": score,
        "strengths": ["Clear communication"] if word_count > 30 else ["Concise response"],
        "improvements": ["Add more technical depth and examples"] if word_count < 50 else [],
        "next_question": "How would you optimize this solution for scale?",
        "ai_powered": False,
    }


@router.get("/company-eligibility/{student_id}/{company_name}")
async def check_company_eligibility(student_id: str, company_name: str, user=Depends(get_current_user)):
    return {
        "student_id": student_id,
        "company": company_name,
        "eligible": True,
        "eligibility_score": 85,
        "met_criteria": ["Academic requirements", "Core technical skills"],
        "missing_criteria": ["Advanced system design"],
        "action_plan": f"Strengthen portfolio projects relevant to {company_name}.",
    }


@router.get("/career-guidance/{student_id}")
async def get_career_guidance(student_id: str, user=Depends(get_current_user)):
    skills = user.get("skills", []) if user.get("id") == student_id else ["Python", "React"]
    degree = user.get("degree", "")
    llm_result = await generate_llm_career_guidance(skills, degree)
    if llm_result and llm_result.get("recommended_paths"):
        return {"student_id": student_id, "recommended_paths": llm_result["recommended_paths"], "ai_powered": True}

    return {
        "student_id": student_id,
        "recommended_paths": [
            {
                "role": "Full Stack AI Engineer",
                "demand": "Very High",
                "avg_salary": "12-18 LPA",
                "key_skills": ["Python", "LLMs", "FastAPI", "Docker"],
            },
            {
                "role": "Cloud Infrastructure Architect",
                "demand": "High",
                "avg_salary": "14-22 LPA",
                "key_skills": ["AWS", "Terraform", "Kubernetes"],
            },
        ],
        "ai_powered": False,
    }
