"""Seed demo users on first startup."""
from app.services.auth_service import create_user, get_user_by_email
from app.database import get_database


DEMO_USERS = [
    {
        "name": "Rahul Sharma",
        "email": "student@hireme.ai",
        "password": "student123",
        "role": "student",
        "extra": {
            "college": "IIT Bombay",
            "institution_name": "IIT Bombay",
            "degree": "B.Tech Computer Science",
            "year": "3rd Year",
            "cgpa": "8.7",
            "skills": ["Python", "React", "Machine Learning", "FastAPI", "SQL"],
            "profileCompleteness": 78,
        },
    },
    {
        "name": "TechCorp Talent Team",
        "email": "company@hireme.ai",
        "password": "company123",
        "role": "company",
        "extra": {
            "organization": "TechCorp AI Labs",
            "industry": "Artificial Intelligence",
        },
    },
    {
        "name": "Institution Administrator",
        "email": "admin@institution.edu",
        "password": "institution123",
        "role": "institution",
        "extra": {
            "institution": "IIT Bombay",
        },
    },
]


async def seed_demo_users():
    for u in DEMO_USERS:
        existing = await get_user_by_email(u["email"])
        if not existing:
            try:
                await create_user(u["name"], u["email"], u["password"], u["role"], u.get("extra"))
            except ValueError:
                pass

    db = await get_database()
    inst = await get_user_by_email("admin@institution.edu")
    student = await get_user_by_email("student@hireme.ai")
    if inst and student:
        inst_id = str(inst["_id"])
        await db.users.update_one(
            {"_id": student["_id"]},
            {"$set": {
                "institution_id": inst_id,
                "college": inst.get("institution", "IIT Bombay"),
                "institution_name": inst.get("institution", "IIT Bombay"),
            }},
        )


async def ensure_indexes():
    db = await get_database()
    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")
    await db.users.create_index("institution_id")
    await db.jobs.create_index("company_id")
    await db.jobs.create_index("status")
    await db.applications.create_index("student_id")
    await db.applications.create_index("opportunity_id")
    await db.applications.create_index("company_id")
    await db.notifications.create_index("user_id")
