"""Recruitment flow API tests — employer posting, job seeker applying, access control."""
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

    db.use_local = True

    with TestClient(app) as c:
        yield c


def _login(client, role: str, email: str, password: str) -> str:
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password, "role": role})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


def _auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def _coding_answers(client, app_id: str) -> dict:
    """Problems are chosen per student now; answer each with its reference solution."""
    from test_coding_agent import REFERENCE
    return {c["id"]: REFERENCE[c["runner_id"]] for c in _stored_assessment(app_id)["coding"]}


def _stored_assessment(app_id: str) -> dict:
    import asyncio
    from app.database import get_database
    from app.routers.applications import _app_id_filter

    async def load():
        database = await get_database()
        return await database.applications.find_one(_app_id_filter(app_id))

    return asyncio.run(load())["assessment"]


def _answer_key(client, app_id: str) -> dict:
    """Answer keys stay server-side; tests read them straight from the store."""
    import asyncio
    from app.database import get_database
    from app.routers.applications import _app_id_filter

    async def load():
        database = await get_database()
        return await database.applications.find_one(_app_id_filter(app_id))

    doc = asyncio.run(load())
    return {q["id"]: q["correct_index"] for q in doc["assessment"]["mcq"]}


class TestAuth:
    def test_login_student(self, client):
        token = _login(client, "student", "student@hireme.ai", "student123")
        assert token

    def test_login_company(self, client):
        token = _login(client, "company", "company@hireme.ai", "company123")
        assert token

    def test_wrong_role_is_rejected(self, client):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": "student@hireme.ai", "password": "student123", "role": "company"},
        )
        assert res.status_code == 401
        assert "registered as an Employee" in res.json()["detail"]

    def test_removed_portal_roles_cannot_log_in(self, client):
        for role in ("institution", "academician", "admin"):
            res = client.post(
                "/api/v1/auth/login",
                json={"email": "student@hireme.ai", "password": "student123", "role": role},
            )
            assert res.status_code == 401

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
        assert all("correct_index" not in q for q in assessment.get("mcq", []))
        assert all("hidden_tests" not in q for q in assessment.get("coding", []))

        mcq_answers = _answer_key(client, app_id)
        coding_answers = _coding_answers(client, app_id)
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
        assert "skill_gaps" in report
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

        student_notifs = client.get("/api/v1/notifications", headers=_auth(student_token))
        assert student_notifs.status_code == 200
        assert student_notifs.json()["unread_count"] >= 1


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
                "mcq": _answer_key(client, app_id),
                "coding": _coding_answers(client, app_id),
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


class TestJobAssessmentStudio:
    def test_studio_flow_matches_skill_studio(self, client):
        company_token = _login(client, "company", "company@hireme.ai", "company123")
        student_token = _login(client, "student", "student@hireme.ai", "student123")

        job_id = client.post(
            "/api/v1/opportunities/jobs",
            headers=_auth(company_token),
            json={
                "title": "Backend Engineer",
                "description": "Python APIs",
                "required_skills": ["Python", "FastAPI"],
                "location": "Remote",
                "opportunity_type": "job",
            },
        ).json()["job_id"]

        # The posted job reaches the student's portal.
        jobs = client.get("/api/v1/opportunities/jobs", headers=_auth(student_token)).json()
        assert any(j["id"] == job_id for j in jobs["opportunities"])

        app_id = client.post(
            "/api/v1/applications/start",
            headers=_auth(student_token),
            json={"opportunity_id": job_id, "name": "Rahul Sharma", "email": "student@hireme.ai",
                  "college": "IIT Bombay", "technical_skills": ["Python", "FastAPI"]},
        ).json()["application_id"]
        client.post(
            f"/api/v1/applications/{app_id}/upload-resume",
            headers=_auth(student_token),
            files={"file": ("r.docx", make_docx_bytes(RESUME_LINES),
                            "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        )
        client.post(f"/api/v1/applications/{app_id}/analyze", headers=_auth(student_token))

        gen = client.post(f"/api/v1/applications/{app_id}/assessment/generate", headers=_auth(student_token))
        assert gen.status_code == 200
        assessment = gen.json()
        assert assessment["focus_skills"][:2] == ["Python", "FastAPI"]
        assert [c["id"] for c in assessment["coding"]] == ["code_1", "code_2"]
        assert all("correct_index" not in q for q in assessment["mcq"])

        mcq = client.post(
            f"/api/v1/applications/{app_id}/assessment/submit/mcq",
            headers=_auth(student_token),
            json={"answers": _answer_key(client, app_id)},
        )
        assert mcq.status_code == 200

        coding = client.post(
            f"/api/v1/applications/{app_id}/assessment/submit/coding",
            headers=_auth(student_token),
            json={"answers": _coding_answers(client, app_id)},
        )
        assert coding.status_code == 200
        turn = coding.json()["interview"]
        assert turn["turn"] == 1 and turn["question"]

        answer = ("I designed and built a FastAPI service in Python with async endpoints, "
                  "PostgreSQL, caching and CI tests, and I measured latency improvements under load.")
        report = None
        for _ in range(turn["total_turns"]):
            res = client.post(
                f"/api/v1/applications/{app_id}/assessment/interview/respond",
                headers=_auth(student_token),
                json={"transcript": answer, "question": turn["question"]},
            )
            assert res.status_code == 200, res.text
            body = res.json()
            turn = body["interview"]
            report = body.get("report")
        assert turn["completed"] is True
        assert report["section_scores"]["coding"] == 100
        assert report["section_scores"]["mcq"] == 100
        assert len(report["details"]["interview"]) == turn["total_turns"]
        assert report["eligible"] is True
        assert report.get("skill_gaps") is not None

        again = client.post(f"/api/v1/applications/{app_id}/assessment/generate", headers=_auth(student_token))
        assert again.status_code == 400

        fin = client.post(f"/api/v1/applications/{app_id}/finalize", headers=_auth(student_token))
        assert fin.status_code == 200
        company_apps = client.get("/api/v1/applications/company", headers=_auth(company_token)).json()
        assert any(a["id"] == app_id for a in company_apps["applications"])


class TestRegistration:
    def test_job_seeker_registers_without_institution(self, client):
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "name": "New Seeker",
                "email": "newseeker@test.com",
                "password": "seeker1234",
                "role": "student",
                "college": "Sri Sairam Engineering College",
            },
        )
        assert reg.status_code == 201, reg.text
        body = reg.json()
        assert body["access_token"]
        assert body["user"]["role"] == "student"
        assert body["user"]["college"] == "Sri Sairam Engineering College"
        assert _login(client, "student", "newseeker@test.com", "seeker1234")

    def test_employer_registers(self, client):
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "name": "Hiring Team",
                "email": "hiring@newco.com",
                "password": "employer123",
                "role": "company",
                "organization": "NewCo",
            },
        )
        assert reg.status_code == 201, reg.text
        assert reg.json()["user"]["organization"] == "NewCo"

    def test_duplicate_email_rejected(self, client):
        res = client.post(
            "/api/v1/auth/register",
            json={"name": "Dup", "email": "student@hireme.ai", "password": "student123", "role": "student"},
        )
        assert res.status_code == 400

    def test_removed_roles_cannot_register(self, client):
        for role in ("institution", "academician", "admin", "mentor"):
            res = client.post(
                "/api/v1/auth/register",
                json={"name": "X", "email": f"{role}@test.com", "password": "password123", "role": role},
            )
            assert res.status_code == 400, role

    def test_short_password_rejected(self, client):
        res = client.post(
            "/api/v1/auth/register",
            json={"name": "X", "email": "short@test.com", "password": "abc", "role": "student"},
        )
        assert res.status_code == 422


class TestAccessControl:
    def test_other_users_cannot_read_an_application(self, client):
        company = _login(client, "company", "company@hireme.ai", "company123")
        student = _login(client, "student", "student@hireme.ai", "student123")
        other_student = _login(client, "student", "student2@hireme.ai", "student456")
        other_company = _login(client, "company", "company2@hireme.ai", "company456")
        job_id = _post_job(client, company, "Access Control Engineer")
        app_id = _start_with_resume(client, student, job_id)

        assert client.get(f"/api/v1/applications/{app_id}/report", headers=_auth(student)).status_code == 200
        assert client.get(f"/api/v1/applications/{app_id}/report", headers=_auth(company)).status_code == 200
        for token in (other_student, other_company):
            assert client.get(f"/api/v1/applications/{app_id}/report", headers=_auth(token)).status_code == 403
            assert client.get(f"/api/v1/applications/{app_id}/resume", headers=_auth(token)).status_code == 403

    def test_only_owner_can_edit_or_close_a_job(self, client):
        company = _login(client, "company", "company@hireme.ai", "company123")
        other_company = _login(client, "company", "company2@hireme.ai", "company456")
        student = _login(client, "student", "student@hireme.ai", "student123")
        job_id = _post_job(client, company, "Editable Role")

        denied = client.patch(f"/api/v1/opportunities/jobs/{job_id}", headers=_auth(other_company), json={"status": "Closed"})
        assert denied.status_code == 404
        assert client.patch(f"/api/v1/opportunities/jobs/{job_id}", headers=_auth(student), json={"status": "Closed"}).status_code == 403

        edited = client.patch(
            f"/api/v1/opportunities/jobs/{job_id}",
            headers=_auth(company),
            json={"title": "Edited Role", "status": "Closed"},
        )
        assert edited.status_code == 200, edited.text
        assert edited.json()["job"]["title"] == "Edited Role"
        assert edited.json()["job"]["status"] == "Closed"

        public = client.get("/api/v1/opportunities/jobs", headers=_auth(student)).json()["opportunities"]
        assert all(j["id"] != job_id for j in public)
        assert client.get(f"/api/v1/opportunities/jobs/{job_id}", headers=_auth(student)).status_code == 404
        assert client.get(f"/api/v1/opportunities/jobs/{job_id}", headers=_auth(company)).status_code == 200

    def test_job_with_applications_is_removed_but_history_kept_and_applicants_told(self, client):
        company = _login(client, "company", "company@hireme.ai", "company123")
        student = _login(client, "student", "student@hireme.ai", "student123")
        job_id = _post_job(client, company, "Keep History Role")
        app_id = _start_with_resume(client, student, job_id)
        res = client.delete(f"/api/v1/opportunities/jobs/{job_id}", headers=_auth(company))
        assert res.status_code == 200 and res.json()["notified"] == 1
        mine = client.get("/api/v1/opportunities/my-postings", headers=_auth(company)).json()["opportunities"]
        assert job_id not in {j["id"] for j in mine}
        assert client.get(f"/api/v1/opportunities/jobs/{job_id}", headers=_auth(student)).status_code == 404
        apps = client.get("/api/v1/applications/my", headers=_auth(student)).json()["applications"]
        assert app_id in {a["id"] for a in apps}
        notes = client.get("/api/v1/notifications", headers=_auth(student)).json()
        notes = notes.get("notifications", notes) if isinstance(notes, dict) else notes
        assert any("removed the posting" in n.get("message", "") for n in notes)


# --- Company applicant view, PDF reports, proctoring termination -------------------------

TINY_JPEG = (
    "data:image/png;base64,"
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)


def _start_with_resume(client, student_token, job_id, name="Rahul Sharma", email="student@hireme.ai"):
    start = client.post(
        "/api/v1/applications/start",
        headers=_auth(student_token),
        json={"opportunity_id": job_id, "name": name, "email": email, "technical_skills": ["Python"]},
    )
    assert start.status_code == 200, start.text
    app_id = start.json()["application_id"]
    up = client.post(
        f"/api/v1/applications/{app_id}/upload-resume",
        headers=_auth(student_token),
        files={"file": ("resume.docx", make_docx_bytes(RESUME_LINES),
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert up.status_code == 200, up.text
    return app_id


def _post_job(client, token, title, opp_type="job"):
    res = client.post(
        "/api/v1/opportunities/jobs",
        headers=_auth(token),
        json={"title": title, "description": "desc", "required_skills": ["Python", "FastAPI"],
              "opportunity_type": opp_type},
    )
    assert res.status_code == 200, res.text
    return res.json()["job_id"]


class TestJeevanCompanyAccount:
    def test_seeded_company_login(self, client):
        assert _login(client, "company", "company2@hireme.ai", "company456")

    def test_seeded_student_login(self, client):
        assert _login(client, "student", "student2@hireme.ai", "student456")


class TestCompanyApplicantsAndReports:
    def test_applicant_visible_after_resume_and_counts(self, client):
        company = _login(client, "company", "company@hireme.ai", "company123")
        student = _login(client, "student", "student@hireme.ai", "student123")
        job_id = _post_job(client, company, "Visibility Role", "internship")

        # J5: a student who started the application is visible at once, in the Visited column.
        draft = client.post("/api/v1/applications/start", headers=_auth(student),
                            json={"opportunity_id": job_id, "name": "Rahul", "email": "student@hireme.ai"})
        assert draft.status_code == 200
        listing = client.get(f"/api/v1/applications/company?opportunity_id={job_id}", headers=_auth(company)).json()
        assert listing["total"] == 1 and listing["applications"][0]["stage"] == "Visited"

        app_id = _start_with_resume(client, student, job_id)  # starting again continues the same application
        assert app_id == draft.json()["application_id"]
        listing = client.get(f"/api/v1/applications/company?opportunity_id={job_id}", headers=_auth(company)).json()
        assert [a["id"] for a in listing["applications"]] == [app_id]
        assert listing["applications"][0]["stage"] == "Visited"
        assert listing["applications"][0]["opportunity_type"] == "internship"
        assert listing["shortlisted"] == []

        postings = client.get("/api/v1/opportunities/my-postings", headers=_auth(company)).json()["opportunities"]
        job = next(j for j in postings if j["id"] == job_id)
        assert job["applicants_count"] == 1 and job["shortlisted_count"] == 0

    def test_pdf_report_and_resume_download_permissions(self, client):
        company = _login(client, "company", "company@hireme.ai", "company123")
        other_company = _login(client, "company", "company2@hireme.ai", "company456")
        student = _login(client, "student", "student@hireme.ai", "student123")
        job_id = _post_job(client, company, "PDF Role")
        app_id = _start_with_resume(client, student, job_id)

        for token in (company, student):
            pdf = client.get(f"/api/v1/applications/{app_id}/report/pdf", headers=_auth(token))
            assert pdf.status_code == 200
            assert pdf.headers["content-type"] == "application/pdf"
            assert pdf.content[:4] == b"%PDF"

        resume = client.get(f"/api/v1/applications/{app_id}/resume", headers=_auth(company))
        assert resume.status_code == 200 and resume.content[:2] == b"PK"

        assert client.get(f"/api/v1/applications/{app_id}/report/pdf", headers=_auth(other_company)).status_code == 403


class TestProctoringTermination:
    def test_terminated_attempt_reported_to_student_and_company(self, client):
        company = _login(client, "company", "company@hireme.ai", "company123")
        student = _login(client, "student", "student@hireme.ai", "student123")
        job_id = _post_job(client, company, "Proctored Role")
        app_id = _start_with_resume(client, student, job_id)
        assert client.post(f"/api/v1/applications/{app_id}/assessment/generate", headers=_auth(student)).status_code == 200

        payload = {
            "reason": "You switched tabs or minimised the browser during the test.",
            "type": "tabSwitch",
            "step": "technical quiz",
            "violations": [{"type": "tabSwitch", "label": "Switched tab", "at": "2026-10-31T10:00:00Z"}],
            "snapshots": [
                {"src": TINY_JPEG, "kind": "camera"},
                {"src": "javascript:alert(1)", "kind": "screen"},  # rejected
            ],
            "answers": {"mcq": {}, "coding": {}},
        }
        res = client.post(f"/api/v1/applications/{app_id}/assessment/terminate", headers=_auth(student), json=payload)
        assert res.status_code == 200, res.text
        report = res.json()
        assert report["eligible"] is False and report["terminated"] is True
        assert report["termination"]["reason"].startswith("You switched tabs")
        assert len(report["termination"]["snapshots"]) == 1
        assert "one sitting" in report["improvements"][0]

        # Idempotent retry, and the assessment cannot be continued afterwards.
        again = client.post(f"/api/v1/applications/{app_id}/assessment/terminate", headers=_auth(student), json=payload)
        assert again.status_code == 200
        blocked = client.post(f"/api/v1/applications/{app_id}/assessment/submit/mcq",
                              headers=_auth(student), json={"answers": {}})
        assert blocked.status_code == 400

        mine = client.get("/api/v1/applications/my", headers=_auth(student)).json()["applications"]
        assert next(a for a in mine if a["id"] == app_id)["termination"]["step"] == "technical quiz"

        listing = client.get("/api/v1/applications/company", headers=_auth(company)).json()
        entry = next(a for a in listing["applications"] if a["id"] == app_id)
        assert entry["stage"] == "Failed" and entry["terminated"] is True
        assert "ended by proctoring" in entry["not_shortlisted_reason"]
        assert any(i["kind"] == "termination" for i in entry["activity"])
        assert entry["ai_shortlisted"] is False and listing["shortlisted"] == []

        pdf = client.get(f"/api/v1/applications/{app_id}/report/pdf", headers=_auth(company))
        assert pdf.status_code == 200 and pdf.content[:4] == b"%PDF"

        notes = client.get("/api/v1/notifications", headers=_auth(company)).json()
        assert any("ended early" in (n.get("title", "") + n.get("message", "")).lower()
                   for n in notes.get("notifications", []))
