"""Recruitment flow API tests — industry posting, student apply, institution tracking."""
import pytest
from io import BytesIO
from docx import Document
from fastapi.testclient import TestClient

from main import app
from app.database import db


def make_docx_bytes(text_lines):
    doc = Document()
    for line in text_lines:
        doc.add_paragraph(line)
    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


RESUME_LINES = [
    "Rahul Sharma",
    "student@hireme.ai",
    "Python developer with FastAPI, React, Docker, PyTorch, and Machine Learning experience.",
    "B.Tech Computer Science CGPA 8.7",
    "Built scalable REST APIs and ML pipelines",
]


@pytest.fixture
def client(tmp_path, monkeypatch):
    data_dir = tmp_path / "data_store"
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir(parents=True)
    data_dir.mkdir(parents=True)

    monkeypatch.setattr("app.services.local_store.DATA_DIR", data_dir)
    monkeypatch.setattr("app.services.resume_storage.settings.RESUME_UPLOAD_DIR", str(upload_dir))
    monkeypatch.setattr("app.config.settings.RESUME_UPLOAD_DIR", str(upload_dir))
    monkeypatch.setattr("app.config.settings.MONGODB_URL", "mongodb://invalid:27017")

    db.client = None
    db.use_local = True

    with TestClient(app) as c:
        yield c


def _login(client, role: str, email: str, password: str) -> str:
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password, "role": role})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


def _auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


class TestAuth:
    def test_login_student(self, client):
        token = _login(client, "student", "student@hireme.ai", "student123")
        assert token

    def test_login_company(self, client):
        token = _login(client, "company", "company@hireme.ai", "company123")
        assert token

    def test_login_institution(self, client):
        token = _login(client, "institution", "admin@institution.edu", "institution123")
        assert token

    def test_invalid_login(self, client):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": "wrong@test.com", "password": "bad", "role": "student"},
        )
        assert res.status_code == 401

    def test_patch_profile_syncs_name(self, client):
        token = _login(client, "student", "student@hireme.ai", "student123")
        res = client.patch(
            "/api/v1/auth/me",
            headers=_auth(token),
            json={"name": "Synced Student Name", "phone": "+91 90000 00000"},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["user"]["name"] == "Synced Student Name"
        assert body["user"]["phone"] == "+91 90000 00000"
        me = client.get("/api/v1/auth/me", headers=_auth(token))
        assert me.json()["user"]["name"] == "Synced Student Name"


class TestIndustryJobPosting:
    def test_company_posts_job(self, client):
        token = _login(client, "company", "company@hireme.ai", "company123")
        res = client.post(
            "/api/v1/opportunities/jobs",
            headers=_auth(token),
            json={
                "title": "Test AI Engineer",
                "description": "Build ML systems",
                "required_skills": ["Python", "FastAPI", "PyTorch"],
                "location": "Bangalore",
                "salary": "12 LPA",
                "opportunity_type": "job",
                "classification": "Entry-level job",
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "created"
        assert data["job"]["title"] == "Test AI Engineer"

    def test_company_lists_own_postings(self, client):
        token = _login(client, "company", "company@hireme.ai", "company123")
        client.post(
            "/api/v1/opportunities/jobs",
            headers=_auth(token),
            json={
                "title": "Backend Dev",
                "description": "API development",
                "required_skills": ["Python"],
                "location": "Remote",
                "opportunity_type": "job",
            },
        )
        res = client.get("/api/v1/opportunities/my-postings", headers=_auth(token))
        assert res.status_code == 200
        assert res.json()["total"] >= 1


class TestStudentJobSearch:
    def test_student_lists_jobs(self, client):
        company_token = _login(client, "company", "company@hireme.ai", "company123")
        client.post(
            "/api/v1/opportunities/jobs",
            headers=_auth(company_token),
            json={
                "title": "Internship ML",
                "description": "ML internship role",
                "required_skills": ["Python", "Machine Learning"],
                "location": "Hyderabad",
                "opportunity_type": "internship",
            },
        )
        student_token = _login(client, "student", "student@hireme.ai", "student123")
        res = client.get("/api/v1/opportunities/jobs", headers=_auth(student_token))
        assert res.status_code == 200
        opps = res.json()["opportunities"]
        assert len(opps) >= 1
        assert any(o["title"] == "Internship ML" for o in opps)


class TestFullRecruitmentFlow:
    def test_application_assessment_and_notifications(self, client):
        company_token = _login(client, "company", "company@hireme.ai", "company123")
        student_token = _login(client, "student", "student@hireme.ai", "student123")
        inst_token = _login(client, "institution", "admin@institution.edu", "institution123")

        job_res = client.post(
            "/api/v1/opportunities/jobs",
            headers=_auth(company_token),
            json={
                "title": "Full Stack Engineer",
                "description": "React and FastAPI development",
                "required_skills": ["Python", "React", "FastAPI"],
                "location": "Bangalore",
                "salary": "10 LPA",
                "opportunity_type": "job",
            },
        )
        job_id = job_res.json()["job_id"]

        start_res = client.post(
            "/api/v1/applications/start",
            headers=_auth(student_token),
            json={
                "opportunity_id": job_id,
                "name": "Rahul Sharma",
                "email": "student@hireme.ai",
                "institution_name": "IIT Bombay",
                "college": "IIT Bombay",
                "degree": "B.Tech CS",
                "cgpa": "8.7",
                "technical_skills": ["Python", "React", "FastAPI", "Machine Learning"],
                "soft_skills": ["Communication"],
            },
        )
        assert start_res.status_code == 200
        app_id = start_res.json()["application_id"]

        content = make_docx_bytes(RESUME_LINES)
        upload_res = client.post(
            f"/api/v1/applications/{app_id}/upload-resume",
            headers=_auth(student_token),
            files={"file": ("resume.docx", content, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        )
        assert upload_res.status_code == 200

        analyze_res = client.post(f"/api/v1/applications/{app_id}/analyze", headers=_auth(student_token))
        assert analyze_res.status_code == 200
        assert analyze_res.json()["match_percentage"] >= 0

        gen_res = client.post(f"/api/v1/applications/{app_id}/assessment/generate", headers=_auth(student_token))
        assert gen_res.status_code == 200
        assessment = gen_res.json()

        mcq_answers = {q["id"]: q["correct_index"] for q in assessment.get("mcq", [])}
        coding_answers = {q["id"]: "def solution():\n    return True\n" for q in assessment.get("coding", [])}
        interview_answers = {
            q["id"]: "I built a project using Python and React with FastAPI backend serving ML models."
            for q in assessment.get("interview", [])
        }

        submit_res = client.post(
            f"/api/v1/applications/{app_id}/assessment/submit",
            headers=_auth(student_token),
            json={"mcq": mcq_answers, "coding": coding_answers, "interview": interview_answers},
        )
        assert submit_res.status_code == 200
        report = submit_res.json()
        assert report["overall_score"] >= 65
        assert report["eligible"] is True
        assert report.get("skill_gaps")
        assert report.get("skill_profile_update")
        assert report.get("ai_learning_summary")

        finalize_res = client.post(f"/api/v1/applications/{app_id}/finalize", headers=_auth(student_token))
        assert finalize_res.status_code == 200
        assert finalize_res.json()["status"] == "submitted"

        company_apps = client.get("/api/v1/applications/company", headers=_auth(company_token))
        assert company_apps.status_code == 200
        assert any(a["id"] == app_id for a in company_apps.json()["applications"])

        company_notifs = client.get("/api/v1/notifications", headers=_auth(company_token))
        assert company_notifs.status_code == 200
        assert company_notifs.json()["unread_count"] >= 1

        inst_opps = client.get("/api/v1/institutions/opportunities", headers=_auth(inst_token))
        assert inst_opps.status_code == 200
        assert len(inst_opps.json()["opportunities"]) >= 1

        inst_apps = client.get("/api/v1/institutions/applications", headers=_auth(inst_token))
        assert inst_apps.status_code == 200
        assert any(a["student_name"] == "Rahul Sharma" for a in inst_apps.json()["applications"])

        inst_notifs = client.get("/api/v1/notifications", headers=_auth(inst_token))
        assert inst_notifs.status_code == 200
        assert inst_notifs.json()["unread_count"] >= 1

        analytics = client.get("/api/v1/institutions/recruitment-analytics", headers=_auth(inst_token))
        assert analytics.status_code == 200
        assert analytics.json()["totalApplications"] >= 1


class TestCompanyPipelineUpdate:
    def test_update_application_stage(self, client):
        company_token = _login(client, "company", "company@hireme.ai", "company123")
        student_token = _login(client, "student", "student@hireme.ai", "student123")

        job_res = client.post(
            "/api/v1/opportunities/jobs",
            headers=_auth(company_token),
            json={
                "title": "DevOps Engineer",
                "description": "Cloud infrastructure",
                "required_skills": ["Docker", "AWS"],
                "location": "Remote",
                "opportunity_type": "job",
            },
        )
        job_id = job_res.json()["job_id"]

        start = client.post(
            "/api/v1/applications/start",
            headers=_auth(student_token),
            json={
                "opportunity_id": job_id,
                "name": "Rahul Sharma",
                "email": "student@hireme.ai",
                "college": "IIT Bombay",
                "technical_skills": ["Docker", "AWS", "Python"],
            },
        )
        app_id = start.json()["application_id"]

        content = make_docx_bytes(RESUME_LINES)
        client.post(
            f"/api/v1/applications/{app_id}/upload-resume",
            headers=_auth(student_token),
            files={"file": ("r.docx", content, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        )
        client.post(f"/api/v1/applications/{app_id}/analyze", headers=_auth(student_token))
        gen = client.post(f"/api/v1/applications/{app_id}/assessment/generate", headers=_auth(student_token)).json()
        client.post(
            f"/api/v1/applications/{app_id}/assessment/submit",
            headers=_auth(student_token),
            json={
                "mcq": {q["id"]: q["correct_index"] for q in gen.get("mcq", [])},
                "coding": {q["id"]: "def f(): return 1" for q in gen.get("coding", [])},
                "interview": {q["id"]: "Detailed project experience answer" for q in gen.get("interview", [])},
            },
        )
        client.post(f"/api/v1/applications/{app_id}/finalize", headers=_auth(student_token))

        stage_res = client.patch(
            f"/api/v1/applications/{app_id}/stage",
            headers=_auth(company_token),
            json={"stage": "Shortlisted", "note": "Strong candidate"},
        )
        assert stage_res.status_code == 200
        assert stage_res.json()["stage"] == "Shortlisted"

        student_notifs = client.get("/api/v1/notifications", headers=_auth(student_token))
        assert student_notifs.json()["unread_count"] >= 1


class TestInstitutionStudentLinking:
    def test_list_registered_institutions(self, client):
        res = client.get("/api/v1/institutions/registry")
        assert res.status_code == 200
        data = res.json()
        assert data["total"] >= 1
        assert any(i["name"] == "IIT Bombay" for i in data["institutions"])

    def test_student_registration_requires_institution(self, client):
        res = client.post(
            "/api/v1/auth/register",
            json={
                "name": "Test Student",
                "email": "newstudent@test.com",
                "password": "student123",
                "role": "student",
            },
        )
        assert res.status_code == 400

    def test_student_registration_links_to_institution(self, client):
        inst_res = client.get("/api/v1/institutions/registry")
        inst_id = inst_res.json()["institutions"][0]["id"]

        reg = client.post(
            "/api/v1/auth/register",
            json={
                "name": "Linked Student",
                "email": "linkedstudent@test.com",
                "password": "student123",
                "role": "student",
                "institution_id": inst_id,
            },
        )
        assert reg.status_code == 201
        user = reg.json()["user"]
        assert user["institution_id"] == inst_id
        assert user["college"] == "IIT Bombay"

        inst_token = _login(client, "institution", "admin@institution.edu", "institution123")
        students_res = client.get("/api/v1/institutions/students", headers=_auth(inst_token))
        assert students_res.status_code == 200
        names = [s["name"] for s in students_res.json()["students"]]
        assert "Linked Student" in names
        assert "Rahul Sharma" in names
