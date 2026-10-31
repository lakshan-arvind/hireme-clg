"""Demo accounts for development (job seeker + employer only).

Created on startup when ``SEED_DEMO_USERS`` is true and ``ENVIRONMENT`` is not
production. In Supabase mode they are real Supabase Auth users.
"""
import logging

from app.config import settings
from app.services.auth_service import AuthError, create_user, get_user_by_email

logger = logging.getLogger(__name__)

DEMO_USERS = [
    {
        "name": "Rahul Sharma",
        "email": "student@hireme.ai",
        "password": "student123",
        "role": "student",
        "extra": {
            "college": "IIT Bombay",
            "degree": "B.Tech Computer Science",
            "year": "3rd Year",
            "cgpa": "8.7",
            "skills": ["Python", "React", "Machine Learning", "FastAPI", "SQL"],
        },
    },
    {
        "name": "Laks",
        "email": "laks@gmail.com",
        "password": "laks@2006",
        "role": "student",
        "extra": {"college": "IIT Bombay", "skills": []},
    },
    {
        "name": "TechCorp Talent Team",
        "email": "company@hireme.ai",
        "password": "company123",
        "role": "company",
        "extra": {"organization": "TechCorp AI Labs", "industry": "Artificial Intelligence"},
    },
    {
        "name": "Jeevan",
        "email": "jeevan@gmail.com",
        "password": "jeevan@2006",
        "role": "company",
        "extra": {"organization": "Jeevan Technologies", "industry": "Technology"},
    },
]


async def seed_demo_users() -> None:
    if not settings.SEED_DEMO_USERS or settings.ENVIRONMENT == "production":
        return
    for u in DEMO_USERS:
        try:
            if await get_user_by_email(u["email"]):
                continue
            await create_user(u["name"], u["email"], u["password"], u["role"], u.get("extra"))
        except AuthError:
            continue
        except Exception as exc:  # noqa: BLE001 - seeding must never stop the API from starting
            logger.warning("Could not seed demo user %s: %s", u["email"], exc)
