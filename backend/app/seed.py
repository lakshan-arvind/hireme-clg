"""Seed demo users on first startup."""
from datetime import datetime, timezone

from app.services.auth_service import create_user, get_user_by_email, hash_password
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
        "name": "Laks",
        "email": "laks@gmail.com",
        "password": "laks@2006",
        "role": "student",
        "extra": {
            "college": "IIT Bombay",
            "institution_name": "IIT Bombay",
            "skills": [],
        },
    },
    {
        "name": "Jeevan",
        "email": "jeevan@gmail.com",
        "password": "jeevan@2006",
        "role": "company",
        "extra": {
            "organization": "Jeevan Technologies",
            "industry": "Technology",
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
    {
        "name": "Dr. Ananya Mehta",
        "email": "faculty@hireme.ai",
        "password": "faculty123",
        "role": "academician",
        "extra": {
            "department": "Computer Science",
            "designation": "Associate Professor",
            "institution": "IIT Bombay",
        },
    },
    {
        "name": "Priya Krishnamurthy",
        "email": "mentor@hireme.ai",
        "password": "mentor123",
        "role": "mentor",
        "extra": {
            "expertise": "Full Stack & Cloud Architecture",
            "experience": "12 years",
        },
    },
]

ADMIN_USER = {
    "name": "System Administrator",
    "email": "admin@hireme.ai",
    "password": "DemoAdmin2026!",
    "role": "admin",
    "extra": {
        "department": "Platform Operations",
        "designation": "Platform Administrator",
    },
}


async def _insert_seed_user(db, user_data: dict) -> None:
    doc = {
        "name": user_data["name"],
        "email": user_data["email"].lower(),
        "password_hash": hash_password(user_data["password"]),
        "role": user_data["role"],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    if user_data.get("extra"):
        doc.update(user_data["extra"])
    await db.users.insert_one(doc)


async def seed_demo_users():
    db = await get_database()

    for u in DEMO_USERS:
        existing = await get_user_by_email(u["email"])
        if not existing:
            try:
                await create_user(u["name"], u["email"], u["password"], u["role"], u.get("extra"))
            except ValueError:
                pass

    existing_admin = await get_user_by_email(ADMIN_USER["email"])
    if not existing_admin:
        await _insert_seed_user(db, ADMIN_USER)

    inst = await get_user_by_email("admin@institution.edu")
    if not inst:
        return
    inst_id = str(inst["_id"])
    for u in DEMO_USERS:
        if u["role"] != "student":
            continue
        student = await get_user_by_email(u["email"])
        if not student:
            continue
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
    await db.skill_analysis_sessions.create_index("student_id")
