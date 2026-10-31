"""Aria, the shared AI interviewer: persona, real-interview flow, answer-driven follow-ups."""
import asyncio

import pytest
from fastapi.testclient import TestClient

from main import app
from app.database import db
from app.services import interviewer


@pytest.fixture(autouse=True)
def no_llm(monkeypatch):
    async def none(*_args, **_kwargs):
        return None
    monkeypatch.setattr("app.services.interviewer.call_llm_json", none)


@pytest.fixture
def client(tmp_path, monkeypatch):
    data_dir = tmp_path / "data_store"
    data_dir.mkdir(parents=True)
    monkeypatch.setattr("app.services.local_store.DATA_DIR", data_dir)
    monkeypatch.setattr("app.config.settings.MONGODB_URL", "mongodb://invalid:27017")
    db.client = None
    db.use_local = True
    with TestClient(app) as c:
        yield c


def _run(coro):
    return asyncio.run(coro)


def test_opening_introduces_aria_and_asks_for_introduction():
    transcript = []
    turn = _run(interviewer.next_turn(transcript, "", candidate_name="Laks Kumar", role="Backend Engineer", company="TechCorp"))
    assert turn["interviewer"]["name"] == "Aria Mitchell"
    assert "Hello Laks" in turn["acknowledgement"]
    assert "I'm Aria Mitchell" in turn["acknowledgement"]
    assert "Backend Engineer role at TechCorp" in turn["acknowledgement"]
    assert "introduce yourself" in turn["question"].lower()
    assert turn["turn"] == 1 and turn["total_turns"] == len(interviewer.STAGES)


def test_follow_up_reacts_to_what_the_candidate_said():
    transcript = []
    _run(interviewer.next_turn(transcript, "", candidate_name="Laks", role="Backend Engineer"))
    turn = _run(interviewer.next_turn(
        transcript,
        "I'm a final-year CS student. I built a placement portal with FastAPI and Docker that served 2000 students.",
        candidate_name="Laks", role="Backend Engineer", skills=["Python"],
    ))
    assert turn["stage"] == "background"
    assert "FastAPI" in turn["question"]
    assert "numbers" in turn["acknowledgement"]


def test_short_answer_gets_asked_to_elaborate():
    transcript = []
    _run(interviewer.next_turn(transcript, "", candidate_name="Laks", role="Backend Engineer"))
    turn = _run(interviewer.next_turn(transcript, "I am Laks.", candidate_name="Laks", role="Backend Engineer"))
    assert "tell me a bit more" in turn["question"].lower()


def test_full_interview_walks_every_stage_then_closes():
    transcript = []
    _run(interviewer.next_turn(transcript, "", candidate_name="Laks", role="Data Analyst"))
    stages = []
    answer = "In my internship I led a team of three, we cut report time by 40% using Python and SQL, and I learned a lot."
    for _ in range(len(interviewer.STAGES)):
        turn = _run(interviewer.next_turn(transcript, answer, candidate_name="Laks", role="Data Analyst"))
        stages.append(turn["stage"])
    assert turn["completed"] is True
    assert "end of the interview" in turn["acknowledgement"]
    assert [t["stage"] for t in transcript] == [s["id"] for s in interviewer.STAGES]
    report = interviewer.build_interview_report(transcript, candidate_name="Laks", role="Data Analyst")
    assert len(report["transcript"]) == len(interviewer.STAGES)
    assert 0 < report["overallScore"] <= 100


def test_mock_interview_session_api(client):
    token = client.post(
        "/api/v1/auth/login",
        json={"email": "student@hireme.ai", "password": "student123", "role": "student"},
    ).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    start = client.post("/api/v1/ai/interview/sessions", headers=headers, json={"role": "ML Engineer", "company": "Acme"})
    assert start.status_code == 200
    session_id = start.json()["session_id"]
    turn = start.json()["interview"]
    assert "Rahul" in turn["acknowledgement"]

    assert client.post(f"/api/v1/ai/interview/sessions/{session_id}/respond", headers=headers, json={"transcript": " "}).status_code == 400

    report = None
    for _ in range(turn["total_turns"]):
        res = client.post(
            f"/api/v1/ai/interview/sessions/{session_id}/respond",
            headers=headers,
            json={"transcript": "I built a PyTorch model serving pipeline that cut latency by 30% for 10k users."},
        )
        assert res.status_code == 200, res.text
        report = res.json().get("report") or report
    assert report["role"] == "ML Engineer"
    assert report["interviewer"]["name"] == "Aria Mitchell"
    assert set(report["scoreBreakdown"]) >= {"technicalKnowledge", "communication", "behavioralSTAR"}

    history = client.get("/api/v1/ai/interview/sessions", headers=headers).json()["sessions"]
    assert history and history[0]["session_id"] == session_id
