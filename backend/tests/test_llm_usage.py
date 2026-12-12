"""M0 token meter: per-session LLM call and token counts, no content logged."""
import asyncio
import logging

import pytest
from docx import Document
from io import BytesIO
from fastapi.testclient import TestClient

from main import app
from app.database import db
from app.services import llm_service, llm_usage


class FakeResponse:
    def __init__(self, status, payload):
        self.status_code = status
        self._payload = payload
        self.text = str(payload)

    def json(self):
        return self._payload


def _fake_client(responses, seen):
    class FakeClient:
        def __init__(self, *a, **k):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *a):
            return False

        async def post(self, url, headers=None, json=None):
            seen.append(dict(json))
            return responses.pop(0)
    return FakeClient


def _ok(content, prompt=120, completion=30, cached=64):
    return FakeResponse(200, {
        "choices": [{"message": {"content": content}}],
        "usage": {"prompt_tokens": prompt, "completion_tokens": completion,
                  "prompt_tokens_details": {"cached_tokens": cached}},
    })


@pytest.fixture
def llm_on(monkeypatch):
    monkeypatch.setattr(llm_service, "is_llm_configured", lambda: True)
    monkeypatch.setattr(llm_service.settings, "FALLBACK_MODELS", "")


def test_scope_counts_tokens_by_purpose(llm_on, monkeypatch):
    seen = []
    monkeypatch.setattr(llm_service.httpx, "AsyncClient", _fake_client([_ok('{"a": 1}'), _ok("hi", 50, 10, 0)], seen))

    async def run():
        with llm_usage.scope() as usage:
            assert await llm_service.call_llm_json("q", purpose="quiz.generate") == {"a": 1}
            assert await llm_service.call_llm("q", purpose="interview.turn") == "hi"
        return usage.summary()

    s = asyncio.run(run())
    assert s["calls"] == 2 and s["prompt_tokens"] == 170 and s["completion_tokens"] == 40
    assert s["cached_tokens"] == 64 and s["total_tokens"] == 210
    assert s["by_purpose"]["quiz.generate"]["calls"] == 1
    assert s["by_purpose"]["interview.turn"]["prompt_tokens"] == 50
    # JSON calls ask the API for JSON mode.
    assert seen[0]["response_format"] == {"type": "json_object"}
    assert "response_format" not in seen[1]


def test_json_mode_retried_without_response_format_when_rejected(llm_on, monkeypatch):
    seen = []
    monkeypatch.setattr(llm_service.httpx, "AsyncClient",
                        _fake_client([FakeResponse(400, {"error": "unsupported"}), _ok('{"ok": true}')], seen))
    assert asyncio.run(llm_service.call_llm_json("q", purpose="x")) == {"ok": True}
    assert "response_format" in seen[0] and "response_format" not in seen[1]


def test_structured_helper_validates_and_caps(llm_on, monkeypatch):
    seen = []
    monkeypatch.setattr(llm_service.httpx, "AsyncClient",
                        _fake_client([_ok('{"question": ""}'), _ok('{"question": "Why?"}')], seen))
    valid = lambda r: bool(r.get("question"))  # noqa: E731
    first = asyncio.run(llm_service.call_llm_structured(purpose="t", system="S", user="U", max_tokens=200,
                                                        validate=valid))
    second = asyncio.run(llm_service.call_llm_structured(purpose="t", system="S", user="U", max_tokens=200,
                                                         validate=valid))
    assert first is None and second == {"question": "Why?"}
    assert seen[0]["max_tokens"] == 200
    assert seen[0]["messages"][0] == {"role": "system", "content": "S"}


def test_failed_calls_are_counted(llm_on, monkeypatch):
    monkeypatch.setattr(llm_service.httpx, "AsyncClient", _fake_client([FakeResponse(500, {})], []))
    monkeypatch.setattr(llm_service, "_call_claude", lambda *a, **k: asyncio.sleep(0, result=None))
    monkeypatch.setattr(llm_service.settings, "GEMINI_API_KEY", "")

    async def run():
        with llm_usage.scope() as usage:
            assert await llm_service.call_llm("q", purpose="p") is None
        return usage.summary()

    s = asyncio.run(run())
    assert s["calls"] == 1 and s["failed_calls"] == 1 and s["total_tokens"] == 0


def test_log_has_counts_but_no_content(llm_on, monkeypatch, caplog):
    monkeypatch.setattr(llm_service.httpx, "AsyncClient", _fake_client([_ok("secret answer")], []))
    with caplog.at_level(logging.INFO, logger="hireme.llm_usage"):
        asyncio.run(llm_service.call_llm("my resume says Ananya Rao", purpose="p"))
    text = caplog.text
    assert "purpose=p" in text and "prompt=120" in text
    assert "Ananya" not in text and "secret answer" not in text


def test_merge_accumulates():
    a = {"calls": 1, "failed_calls": 0, "prompt_tokens": 10, "completion_tokens": 5, "cached_tokens": 0,
         "by_purpose": {"x": {"calls": 1, "failed_calls": 0, "prompt_tokens": 10, "completion_tokens": 5,
                              "cached_tokens": 0}}}
    m = llm_usage.merge(a, a)
    assert m["calls"] == 2 and m["total_tokens"] == 30 and m["by_purpose"]["x"]["prompt_tokens"] == 20


# ---------------------------------------------------------------- per-session totals via the API
@pytest.fixture
def client(tmp_path, monkeypatch):
    data_dir = tmp_path / "data_store"
    data_dir.mkdir(parents=True)
    (tmp_path / "uploads").mkdir()
    monkeypatch.setattr("app.services.local_store.DATA_DIR", data_dir)
    monkeypatch.setattr("app.config.settings.RESUME_UPLOAD_DIR", str(tmp_path / "uploads"))
    db.use_local = True
    with TestClient(app) as c:
        yield c


def test_session_accumulates_llm_usage(client, monkeypatch):
    async def fake_structured(*, purpose, **kw):
        llm_usage.record(purpose, provider="test", model="m", ok=True, prompt_tokens=100, completion_tokens=20)
        return None  # the Question Agent then fills gaps from related bank questions

    # Cloud & DevOps includes Kubernetes, which the starting bank doesn't cover -> one gap call per quiz.
    monkeypatch.setattr("app.services.llm_service.is_llm_configured", lambda: True)
    monkeypatch.setattr("app.services.llm_service.call_llm_structured", fake_structured)
    tok = client.post("/api/v1/auth/login", json={"email": "student@hireme.ai", "password": "student123",
                                                  "role": "student"}).json()["access_token"]
    h = {"Authorization": f"Bearer {tok}"}
    sid = client.post("/api/v1/skill-analysis/sessions", headers=h).json()["session_id"]
    client.patch(f"/api/v1/skill-analysis/sessions/{sid}/interests", headers=h,
                 json={"interests": ["Cloud & DevOps"], "target_roles": []})
    assert client.post(f"/api/v1/skill-analysis/sessions/{sid}/generate-assessment", headers=h).status_code == 200
    assert client.post(f"/api/v1/skill-analysis/sessions/{sid}/generate-assessment", headers=h).status_code == 200
    usage = client.get(f"/api/v1/skill-analysis/sessions/{sid}", headers=h).json()["llm_usage"]
    assert usage["calls"] == 2 and usage["total_tokens"] == 240
    assert usage["by_purpose"]["quiz.generate"]["calls"] == 2


def test_report_shows_ai_usage_including_its_own_call(monkeypatch):
    """M10: the report's usage line adds the stored total and the current request (the summary call)."""
    import asyncio

    from app.services.llm_usage import BASELINE, usage_report

    stored = {"calls": 5, "prompt_tokens": 1500, "completion_tokens": 300,
              "by_purpose": {"interview.turn": {"calls": 5, "prompt_tokens": 1500, "completion_tokens": 300}}}

    async def go():
        with llm_usage.scope():
            llm_usage.record("report.summary", provider="t", model="m", ok=True, prompt_tokens=150, completion_tokens=90)
            return usage_report(stored, {"from_bank": 4, "generated": 2})

    u = asyncio.run(go())
    assert (u["calls"], u["total_tokens"]) == (6, 2040)
    assert u["by_purpose"]["report.summary"] == {"calls": 1, "tokens": 240}
    assert (u["questions_from_bank"], u["questions_generated"]) == (4, 2)
    assert u["baseline"] == BASELINE and "Resume Agent" in u["agents_without_ai"]
