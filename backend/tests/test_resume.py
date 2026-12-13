import pytest
from io import BytesIO
from docx import Document
from fastapi.testclient import TestClient

from main import app
from app.services.resume_parser import (
    InvalidResumeError,
    parse_resume,
    _find_skills,
    _calculate_ats_score,
)
from app.services import resume_storage


@pytest.fixture
def client(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    data_dir = tmp_path / "data_store"
    data_dir.mkdir(parents=True)
    monkeypatch.setattr("app.services.local_store.DATA_DIR", data_dir)
    monkeypatch.setattr("app.config.settings.RESUME_UPLOAD_DIR", str(upload_dir))
    with TestClient(app) as c:
        yield c


def _student_headers(client, email="student@hireme.ai", password="student123"):
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password, "role": "student"})
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def make_docx_bytes(text_lines):
    doc = Document()
    for line in text_lines:
        doc.add_paragraph(line)
    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


SAMPLE_LINES = [
    "Rahul Sharma",
    "student@hireme.ai",
    "Professional Summary",
    "Python developer with FastAPI, React, Docker, and Machine Learning experience.",
    "B.Tech Computer Science CGPA 8.7 2022 - 2026",
    "AI Engineering Intern at TechCorp Labs",
    "Built scalable REST APIs and improved model accuracy by 14%",
    "Project: HireMe AI matching engine using Python and React",
]


class TestResumeParser:
    def test_find_skills(self):
        text = "Experienced in Python, FastAPI, React, Docker, and PyTorch."
        skills = _find_skills(text)
        assert "Python" in skills
        assert "FastAPI" in skills

    def test_calculate_ats_score(self):
        text = "Built Python REST APIs with 20% performance improvement using Docker and CI/CD."
        result = _calculate_ats_score(text, ["Python", "Docker"])
        assert result["score"] >= 55
        assert len(result["highlights"]) >= 1

    def test_parse_docx_resume(self):
        content = make_docx_bytes(SAMPLE_LINES)
        analysis = parse_resume(content, "rahul_resume.docx")
        assert analysis["candidate_name"]
        assert "Python" in analysis["technical_skills"]
        assert analysis["ats_score"] >= 55
        assert len(analysis["education"]) >= 1
        assert analysis["resume_validation"]["is_resume"] is True

    def test_reject_non_resume_document(self):
        invoice = make_docx_bytes([
            "TAX INVOICE",
            "Invoice No: 4521   Date: 12/03/2025",
            "Bill To: Acme Traders, Chennai",
            "Item: Office chairs x 10 ..... Rs 45,000",
            "GSTIN: 33ABCDE1234F1Z5",
            "Amount Due: Rs 53,100. Terms and conditions apply.",
        ])
        with pytest.raises(InvalidResumeError):
            parse_resume(invoice, "resume.docx")

    def test_reject_essay_without_resume_structure(self):
        essay = make_docx_bytes([
            "The History of the Printing Press",
            "The printing press transformed how knowledge spread across Europe in the fifteenth century. "
            "Before its invention, books were copied by hand, which made them rare and expensive. "
            "Johannes Gutenberg combined movable metal type, oil-based ink and a wooden press to "
            "produce pages quickly, and within decades print shops appeared in most major cities.",
        ])
        with pytest.raises(InvalidResumeError):
            parse_resume(essay, "my_cv.docx")

    def test_reject_renamed_file(self):
        with pytest.raises(InvalidResumeError):
            parse_resume(b"\x89PNG\r\n\x1a\nnot really a pdf", "resume.pdf")


class TestResumeAPI:
    def test_health(self, client):
        res = client.get("/health")
        assert res.status_code == 200
        assert res.json()["status"] == "healthy"

    def test_upload_requires_student_login(self, client):
        content = make_docx_bytes(SAMPLE_LINES)
        res = client.post("/api/v1/students/resume/upload", files={"file": ("r.docx", content, DOCX)})
        assert res.status_code == 401

    def test_upload_and_fetch_resume(self, client):
        headers = _student_headers(client)
        content = make_docx_bytes(SAMPLE_LINES)
        res = client.post(
            "/api/v1/students/resume/upload",
            params={"target_role": "Software Engineer"},
            headers=headers,
            files={"file": ("rahul_resume.docx", content, DOCX)},
        )
        assert res.status_code == 200, res.text
        data = res.json()
        assert data["success"] is True
        assert data["ats_score"] >= 55
        assert "Python" in data["parsed_skills"]
        assert data["file"]["preview_url"].startswith("/api/v1/students/resume/files/")

        get_res = client.get("/api/v1/students/resume", headers=headers)
        assert get_res.status_code == 200
        assert get_res.json()["has_resume"] is True
        assert get_res.json()["analysis"]["technical_skills"]

    def test_resumes_are_private_per_user(self, client):
        owner = _student_headers(client)
        other = _student_headers(client, "student2@hireme.ai", "student456")
        client.post(
            "/api/v1/students/resume/upload",
            headers=owner,
            files={"file": ("resume.docx", make_docx_bytes(SAMPLE_LINES), DOCX)},
        )
        assert client.get("/api/v1/students/resume", headers=other).json()["has_resume"] is False

    def test_signed_link_downloads_and_previews(self, client):
        headers = _student_headers(client)
        upload = client.post(
            "/api/v1/students/resume/upload",
            headers=headers,
            files={"file": ("resume.docx", make_docx_bytes(SAMPLE_LINES), DOCX)},
        )
        file_info = upload.json()["file"]
        download = client.get(file_info["download_url"])
        assert download.status_code == 200
        assert len(download.content) > 0
        assert "attachment" in download.headers.get("content-disposition", "").lower()

        preview = client.get(file_info["preview_url"])
        assert preview.status_code == 200
        assert "inline" in preview.headers.get("content-disposition", "").lower()

    def test_unsigned_link_is_rejected(self, client):
        headers = _student_headers(client)
        upload = client.post(
            "/api/v1/students/resume/upload",
            headers=headers,
            files={"file": ("resume.docx", make_docx_bytes(SAMPLE_LINES), DOCX)},
        )
        resume_id = upload.json()["resume_id"]
        assert client.get(f"/api/v1/students/resume/files/{resume_id}").status_code == 403
        assert client.get(f"/api/v1/students/resume/files/{resume_id}?sig=forged").status_code == 403

    def test_reanalyze_resume(self, client):
        headers = _student_headers(client)
        client.post(
            "/api/v1/students/resume/upload",
            headers=headers,
            files={"file": ("resume.docx", make_docx_bytes(SAMPLE_LINES), DOCX)},
        )
        res = client.post("/api/v1/students/resume/reanalyze", headers=headers)
        assert res.status_code == 200
        assert res.json()["ats_score"] >= 55

    def test_reject_invalid_file_type(self, client):
        res = client.post(
            "/api/v1/students/resume/upload",
            headers=_student_headers(client),
            files={"file": ("notes.txt", b"hello", "text/plain")},
        )
        assert res.status_code == 400

    def test_reject_empty_file(self, client):
        res = client.post(
            "/api/v1/students/resume/upload",
            headers=_student_headers(client),
            files={"file": ("empty.pdf", b"", "application/pdf")},
        )
        assert res.status_code == 400

    def test_reject_fake_resume_upload(self, client):
        content = make_docx_bytes(["Shopping list", "Milk, eggs, bread, rice and vegetables for the week."])
        res = client.post(
            "/api/v1/students/resume/upload",
            headers=_student_headers(client),
            files={"file": ("resume.docx", content, DOCX)},
        )
        assert res.status_code == 422
        assert "doesn't look like a resume" in res.json()["detail"]
