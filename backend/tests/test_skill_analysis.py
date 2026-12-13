"""Skill analysis journey API smoke tests."""
import pytest
from io import BytesIO
from docx import Document
from fastapi.testclient import TestClient

from main import app
from app.database import db


def _resume_bytes():
    doc = Document()
    for line in [
        "Priya Nair",
        "priya.nair@example.com | +91 98765 43210",
        "Education",
        "B.Tech Computer Science, ABC Institute of Technology, 2022 - 2026, CGPA 8.4",
        "Skills",
        "Python, React, Machine Learning, FastAPI, Docker",
        "Projects",
        "Built a placement portal with React and FastAPI",
    ]:
        doc.add_paragraph(line)
    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


@pytest.fixture
def client(tmp_path, monkeypatch):
    data_dir = tmp_path / "data_store"
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir(parents=True)
    data_dir.mkdir(parents=True)
    monkeypatch.setattr("app.services.local_store.DATA_DIR", data_dir)
    monkeypatch.setattr("app.services.resume_storage.settings.RESUME_UPLOAD_DIR", str(upload_dir))
    monkeypatch.setattr("app.config.settings.RESUME_UPLOAD_DIR", str(upload_dir))
    db.use_local = True
    with TestClient(app) as c:
        yield c


def _student_token(client):
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "student@hireme.ai", "password": "student123", "role": "student"},
    )
    assert res.status_code == 200
    return res.json()["access_token"]


def test_skill_analysis_rejects_non_resume(client):
    token = _student_token(client)
    headers = {"Authorization": f"Bearer {token}"}
    session_id = client.post("/api/v1/skill-analysis/sessions", headers=headers).json()["session_id"]
    client.patch(
        f"/api/v1/skill-analysis/sessions/{session_id}/interests",
        headers=headers,
        json={"interests": ["Cloud & DevOps"], "target_roles": []},
    )

    doc = Document()
    doc.add_paragraph("Chapter 1: Introduction to Thermodynamics. Heat flows from hot bodies to cold bodies.")
    buf = BytesIO()
    doc.save(buf)
    files = {"file": ("resume.docx", buf.getvalue(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
    up = client.post(f"/api/v1/skill-analysis/sessions/{session_id}/resume", headers=headers, files=files)
    assert up.status_code == 422
    assert "resume" in up.json()["detail"].lower()

    session = client.get(f"/api/v1/skill-analysis/sessions/{session_id}", headers=headers).json()
    assert session["step"] == "resume"
    assert session["has_resume"] is False


def test_skill_analysis_flow(client):
    token = _student_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    start = client.post("/api/v1/skill-analysis/sessions", headers=headers)
    assert start.status_code == 200
    session_id = start.json()["session_id"]

    patch = client.patch(
        f"/api/v1/skill-analysis/sessions/{session_id}/interests",
        headers=headers,
        json={"interests": ["Full-Stack Web Development"], "target_roles": ["Software Engineer"]},
    )
    assert patch.status_code == 200

    files = {"file": ("resume.docx", _resume_bytes(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
    up = client.post(f"/api/v1/skill-analysis/sessions/{session_id}/resume", headers=headers, files=files)
    assert up.status_code == 200

    gen = client.post(f"/api/v1/skill-analysis/sessions/{session_id}/generate-assessment", headers=headers)
    assert gen.status_code == 200
    assessment = gen.json()["assessment"]
    assert assessment.get("mcq")

    mcq_answers = {q["id"]: 0 for q in assessment["mcq"]}
    client.post(
        f"/api/v1/skill-analysis/sessions/{session_id}/submit/mcq",
        headers=headers,
        json={"answers": mcq_answers},
    )

    coding = {
        q["id"]: "def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []\n"
        if "two_sum" in q.get("question", "")
        else "def is_palindrome(s):\n    return s == s[::-1]\n"
        for q in assessment.get("coding", [])
    }
    iv_start = client.post(
        f"/api/v1/skill-analysis/sessions/{session_id}/submit/coding",
        headers=headers,
        json={"answers": coding},
    )
    assert iv_start.status_code == 200
    first_turn = iv_start.json()["interview"]
    question = first_turn["question"]
    assert question
    # Aria opens like a real interview: she introduces herself and asks for an introduction.
    assert first_turn["interviewer"]["name"] == "Aria Mitchell"
    assert "Aria Mitchell" in first_turn["acknowledgement"]
    assert "introduce yourself" in question.lower()

    completed = False
    # The practice interview adapts its length (P1); it never runs past max_turns.
    for _ in range(first_turn["max_turns"]):
        resp = client.post(
            f"/api/v1/skill-analysis/sessions/{session_id}/interview/respond",
            headers=headers,
            json={"transcript": "I built a scalable project using modern stack with metrics and tests.", "question": question},
        )
        assert resp.status_code == 200
        if resp.json()["interview"].get("completed"):
            report = resp.json().get("report")
            assert report
            assert "overall_score" in report
            assert report.get("performance_report") is not None
            assert "eligible_companies" in report
            assert "improvement_areas_for_opportunities" in report
            assert report.get("skill_gaps")
            assert report.get("course_recommendations")
            assert report.get("skill_profile_update")
            completed = True
            break
        question = resp.json()["interview"].get("question") or question
    assert completed, "interview should finish within max_turns answers"
    assert report.get("interview_coverage"), "the report lists what the interview found for each requirement"
