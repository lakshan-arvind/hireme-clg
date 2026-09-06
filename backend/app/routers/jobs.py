from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class JobPost(BaseModel):
    title: str
    description: str
    required_skills: List[str]
    location: str
    salary: Optional[str] = None
    opportunity_type: str  # job | internship | apprenticeship | project

@router.get("/jobs")
async def list_jobs(skip: int = 0, limit: int = 20):
    """List all available jobs and internships (FRD FR-15, FR-17)."""
    return {
        "total": 2,
        "opportunities": [
            {
                "id": "job_001",
                "type": "job",
                "title": "Associate AI Engineer",
                "company": "TechCorp AI Labs",
                "required_skills": ["Python", "PyTorch", "FastAPI"],
                "salary": "12 LPA",
                "location": "Bangalore",
                "match_score": 96
            },
            {
                "id": "int_002",
                "type": "internship",
                "title": "Backend Systems Apprentice",
                "company": "CloudScale Systems",
                "required_skills": ["Docker", "AWS", "Python"],
                "stipend": "25,000/month",
                "location": "Remote",
                "match_score": 89
            }
        ]
    }

@router.post("/jobs")
async def create_job(job: JobPost):
    """Industry posts a new job/internship/project (FRD FR-15)."""
    return {
        "status": "created",
        "job_id": "job_sim_003",
        "title": job.title,
        "type": job.opportunity_type
    }

@router.post("/apply/{opportunity_id}")
async def apply_for_opportunity(opportunity_id: str, student_id: str):
    """Student applies for a job or internship (FRD FR-18)."""
    return {
        "status": "applied",
        "application_id": "app_sim_2026",
        "opportunity_id": opportunity_id,
        "stage": "Applied"
    }
