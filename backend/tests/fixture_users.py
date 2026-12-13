"""Accounts for automated tests only. The app itself no longer creates any demo users.

``tests/conftest.py`` creates them whenever a test starts the app, and ``tests/e2e_server.py`` creates
them for the Playwright suite in a throwaway local data store.
"""
from app.services.auth_service import AuthError, create_user, get_user_by_email

TEST_USERS = [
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
        "name": "Second Student",
        "email": "student2@hireme.ai",
        "password": "student456",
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
        "name": "Second Company",
        "email": "company2@hireme.ai",
        "password": "company456",
        "role": "company",
        "extra": {"organization": "Second Co", "industry": "Technology"},
    },
]



async def create_test_users() -> None:
    for u in TEST_USERS:
        try:
            if await get_user_by_email(u["email"]):
                continue
            await create_user(u["name"], u["email"], u["password"], u["role"], u.get("extra"))
        except AuthError:
            continue
