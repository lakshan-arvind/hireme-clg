from fastapi import APIRouter

router = APIRouter()


@router.get("/dashboard/{institution_id}")
async def get_institution_dashboard(institution_id: str):
    return {
        "institution_id": institution_id,
        "total_students": 1240,
        "placement_rate": 78.5,
        "skill_gap_alerts": 42,
    }
