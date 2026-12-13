from contextlib import asynccontextmanager

import pytest

from app.config import settings
from app.database import db
from fixture_users import create_test_users  # tests/ is on sys.path (rootdir conftest)


@pytest.fixture(autouse=True)
def _offline_store(monkeypatch):
    """Force local mode so the suite never touches a configured Supabase project."""
    monkeypatch.setattr(settings, "SUPABASE_URL", "")
    monkeypatch.setattr(settings, "SUPABASE_SERVICE_ROLE_KEY", "")
    db.use_local = True
    yield


@pytest.fixture(autouse=True)
def _test_users(monkeypatch):
    """Create the test accounts whenever a test starts the app (TestClient enters its lifespan)."""
    from main import app

    original = app.router.lifespan_context

    @asynccontextmanager
    async def lifespan(a):
        async with original(a) as state:
            await create_test_users()
            yield state

    monkeypatch.setattr(app.router, "lifespan_context", lifespan)


@pytest.fixture(autouse=True)
def _no_real_llm(monkeypatch):
    """Never call the real LLM from tests: no token spend, no network, deterministic results.

    Tests that exercise LLM paths fake the call and switch this back on themselves.
    """
    monkeypatch.setattr("app.services.llm_service.is_llm_configured", lambda: False)
