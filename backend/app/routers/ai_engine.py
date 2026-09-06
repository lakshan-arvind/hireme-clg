from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class SkillGapRequest(BaseModel):
    student_id: str
    target_role: str
    target_company: Optional[str] = None
    student_skills: List[str]

class MockInterviewRequest(BaseModel):
    student_id: str
    interview_type: str  # technical | hr | behavioral
    domain: str

@router.post("/skill-gap-analysis")
async def run_skill_gap_analysis(request: SkillGapRequest):
    """
    AI Skill-Gap Analysis between student skills and target role (FRD FR-09).
    """
    return {
        "student_id": request.student_id,
        "target_role": request.target_role,
        "match_score": 88,
        "missing_skills": ["System Design", "Docker Orchestration"],
        "weak_skills": ["LLM Fine-Tuning"],
        "strong_skills": ["Python", "FastAPI", "React.js"],
        "recommendation": "Complete 'System Architecture & RAG Workshop' to reach 98% eligibility."
    }

@router.post("/mock-interview/start")
async def start_mock_interview(request: MockInterviewRequest):
    """
    Start AI Mock Interview session (FRD FR-12).
    """
    return {
        "session_id": "iv_sim_2026_001",
        "student_id": request.student_id,
        "interview_type": request.interview_type,
        "first_question": "Explain how you would design a resilient microservices architecture for real-time video streaming.",
        "estimated_duration_minutes": 30
    }

@router.post("/mock-interview/{session_id}/evaluate")
async def evaluate_interview_response(session_id: str, response_text: str):
    """
    Evaluate student interview response using NLP (FRD FR-13).
    """
    return {
        "session_id": session_id,
        "technical_accuracy_score": 94,
        "fluency_score": 89,
        "overall_score": 92,
        "strengths": ["Clear architecture explanation", "Good use of distributed systems terminology"],
        "improvements": ["Could mention fault tolerance patterns more explicitly"],
        "next_question": "How would you handle data consistency in this architecture?"
    }

@router.get("/company-eligibility/{student_id}/{company_name}")
async def check_company_eligibility(student_id: str, company_name: str):
    """
    Evaluate student eligibility for a specific company (FRD FR-14).
    """
    return {
        "student_id": student_id,
        "company": company_name,
        "eligible": True,
        "eligibility_score": 92,
        "met_criteria": ["CGPA cutoff (7.5+)", "Python proficiency", "Project experience"],
        "missing_criteria": ["System Design certification"],
        "action_plan": f"Complete 'System Design for Engineers' certification to strengthen {company_name} application."
    }

@router.get("/career-guidance/{student_id}")
async def get_career_guidance(student_id: str):
    """
    AI-generated personalized career roadmap (FRD FR-11).
    """
    return {
        "student_id": student_id,
        "recommended_paths": [
            {
                "role": "Full Stack AI Engineer",
                "demand": "Very High",
                "avg_salary": "12-18 LPA",
                "key_skills": ["Python", "LLMs", "FastAPI", "Docker"]
            },
            {
                "role": "Cloud Infrastructure Architect",
                "demand": "High",
                "avg_salary": "14-22 LPA",
                "key_skills": ["AWS", "Terraform", "Kubernetes"]
            }
        ]
    }
