import pytest

from app.config import settings
from app.database import db


@pytest.fixture(autouse=True)
def _offline_store(monkeypatch):
    """Force local mode so the suite never touches a configured Supabase project."""
    monkeypatch.setattr(settings, "SUPABASE_URL", "")
    monkeypatch.setattr(settings, "SUPABASE_SERVICE_ROLE_KEY", "")
    monkeypatch.setattr(settings, "SEED_DEMO_USERS", True)
    db.use_local = True
    yield
