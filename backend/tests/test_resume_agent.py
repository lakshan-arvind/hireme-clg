"""Resume Agent: rule-based resume verification + JSON extraction (no LLM)."""
from io import BytesIO
from pathlib import Path

import pytest
from docx import Document
from fastapi.testclient import TestClient

from main import app
from app.agents import INVALID_DOCUMENT_MESSAGE, InvalidDocumentError, resume_agent
from app.database import db

SAMPLE_PDF = Path(__file__).resolve().parents[2] / "frontend" / "e2e" / "fixtures" / "sample-resume.pdf"
DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def docx(lines):
    d = Document()
    for line in lines:
        d.add_paragraph(line)
    buf = BytesIO()
    d.save(buf)
    return buf.getvalue()


AI_ENGINEER = [
    "ANANYA RAO",
    "ananya.rao@example.com | +91 98450 12345 | Hyderabad | linkedin.com/in/ananyarao | github.com/ananyarao",
    "PROFESSIONAL SUMMARY",
    "AI Engineer building LLM, RAG and AI agent applications in production.",
    "TECHNICAL SKILLS",
    "Languages: Python, SQL",
    "ML: PyTorch, TensorFlow, Scikit-learn, NLP, Deep Learning",
    "GenAI: LangChain, LangGraph, LlamaIndex, RAG, Prompt Engineering",
    "Vector DBs: FAISS, Pinecone, ChromaDB",
    "Cloud: AWS, Docker, Kubernetes, CI/CD",
    "WORK EXPERIENCE",
    "AI Engineer | Infosys | Jan 2023 - Dec 2024",
    "- Built a RAG assistant with LangChain and Pinecone",
    "Machine Learning Engineer",
    "TCS",
    "Jul 2021 - Dec 2022",
    "Data Science Intern at Zoho (Jan 2021 - Jun 2021)",
    "EDUCATION",
    "Master of Technology in Artificial Intelligence, IIIT Hyderabad, 2019 - 2021, CGPA 9.1/10",
    "B.E. Computer Science, Anna University, 2015-2019, 82%",
    "PROJECTS",
    "Agentic Interview Bot - LangGraph, FastAPI, ChromaDB",
    "- Multi-agent interviewer that scores answers",
    "CERTIFICATIONS",
    "- AWS Certified Machine Learning Specialty",
    "Languages Known: English, Hindi",
]


class TestResumeAgent:
    def test_extracts_structured_profile(self):
        p = resume_agent.run(docx(AI_ENGINEER), "ananya.docx").profile
        c = p["candidate"]
        assert c["name"] == "Ananya Rao"
        assert c["email"] == "ananya.rao@example.com"
        assert c["phone"] == "+91 98450 12345"
        assert c["location"] == "Hyderabad"
        assert c["links"]["linkedin"] == "linkedin.com/in/ananyarao"
        assert c["links"]["github"] == "github.com/ananyarao"
        assert p["summary"].startswith("AI Engineer building LLM")

        assert [e["degree"] for e in p["education"]] == ["Master of Technology", "B.E."]
        assert p["education"][0]["specialization"] == "Artificial Intelligence"
        assert p["education"][0]["institution"] == "IIIT Hyderabad"
        assert p["education"][0]["score"] == "CGPA 9.1/10"
        assert p["education"][1]["score"] == "82%"
        assert p["highest_education"] == "Master's Degree"

        roles = [(e["role"], e["company"]) for e in p["experience"]]
        assert roles == [("AI Engineer", "Infosys"), ("Machine Learning Engineer", "TCS"),
                         ("Data Science Intern", "Zoho")]
        assert p["experience"][0]["highlights"] == ["Built a RAG assistant with LangChain and Pinecone"]
        assert p["experience"][2]["is_internship"] is True
        assert p["total_experience_years"] == 3.5  # 24 + 18 months, internship excluded
        assert p["internship_experience_months"] == 6

        s = p["skills"]  # same categories as the structured job description
        assert s["programming_languages"] == ["Python", "SQL"]
        assert {"PyTorch", "TensorFlow", "Scikit-learn", "Natural Language Processing"} <= set(s["machine_learning"])
        assert {"LangChain", "LangGraph", "LlamaIndex", "Retrieval-Augmented Generation"} <= set(s["generative_ai"])
        assert s["vector_databases"] == ["FAISS", "Pinecone", "ChromaDB"]
        assert {"AWS", "Docker", "Kubernetes", "CI/CD"} <= set(s["cloud_and_deployment"])

        assert p["projects"][0]["name"] == "Agentic Interview Bot"
        assert set(p["projects"][0]["technologies"]) == {"LangGraph", "FastAPI", "ChromaDB"}
        assert p["certifications"] == ["AWS Certified Machine Learning Specialty"]
        assert p["languages_known"] == ["English", "Hindi"]
        assert p["agent"]["llm_tokens_used"] == 0

    def test_profile_has_no_raw_text(self):
        p = resume_agent.run(docx(AI_ENGINEER), "a.docx").profile
        assert "parsed_text_preview" not in str(p.keys())
        assert "text" not in p

    def test_reads_pdf(self):
        p = resume_agent.run(SAMPLE_PDF.read_bytes(), "resume.pdf").profile
        assert p["candidate"]["name"] == "Laks Kumar"
        assert p["candidate"]["links"]["portfolio"] is None  # email domain is not a link
        assert p["education"][0]["institution"] == "IIT Bombay"
        assert p["experience"][0]["company"] == "Acme Labs"

    @pytest.mark.parametrize("content,filename", [
        (docx(["INVOICE #2231", "Bill to: Acme Corp", "Amount due: Rs 45,000", "GSTIN 29ABCDE1234F1Z5"]), "resume.docx"),
        (docx(["Chapter 1: Introduction to Thermodynamics.", "Heat flows from hot bodies to cold bodies."]), "cv.docx"),
        (b"\x89PNG\r\n\x1a\nnot a pdf", "resume.pdf"),
        (b"PK\x03\x04broken zip", "resume.docx"),
        (b"plain text resume", "resume.txt"),
        (b"", "resume.pdf"),
    ], ids=["invoice", "textbook-notes", "image-renamed-pdf", "broken-docx", "txt-file", "empty-file"])
    def test_invalid_documents_get_one_message(self, content, filename):
        with pytest.raises(InvalidDocumentError) as exc:
            resume_agent.run(content, filename)
        assert str(exc.value) == INVALID_DOCUMENT_MESSAGE == "Invalid document, try again to upload the resume."


@pytest.fixture
def client(tmp_path, monkeypatch):
    data_dir = tmp_path / "data_store"
    upload_dir = tmp_path / "uploads"
    data_dir.mkdir(parents=True)
    upload_dir.mkdir(parents=True)
    monkeypatch.setattr("app.services.local_store.DATA_DIR", data_dir)
    monkeypatch.setattr("app.config.settings.RESUME_UPLOAD_DIR", str(upload_dir))
    db.use_local = True
    with TestClient(app) as c:
        yield c


def _session(client):
    tok = client.post("/api/v1/auth/login", json={"email": "student@hireme.ai", "password": "student123",
                                                  "role": "student"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {tok}"}
    sid = client.post("/api/v1/skill-analysis/sessions", headers=headers).json()["session_id"]
    return headers, sid


def test_skill_analyser_upload_returns_profile(client):
    headers, sid = _session(client)
    res = client.post(f"/api/v1/skill-analysis/sessions/{sid}/resume", headers=headers,
                      files={"file": ("ananya.docx", docx(AI_ENGINEER), DOCX)})
    assert res.status_code == 200, res.text
    profile = res.json()["resume_profile"]
    assert profile["candidate"]["name"] == "Ananya Rao"
    session = client.get(f"/api/v1/skill-analysis/sessions/{sid}", headers=headers).json()
    assert session["resume_profile"]["candidate"]["email"] == "ananya.rao@example.com"

    # Reusing the profile resume runs the agent on the saved file.
    again = client.post(f"/api/v1/skill-analysis/sessions/{sid}/use-existing-resume", headers=headers)
    assert again.status_code == 200
    assert again.json()["resume_profile"]["candidate"]["name"] == "Ananya Rao"


def test_skill_analyser_rejects_invalid_document(client):
    headers, sid = _session(client)
    for name, content in [("notes.docx", docx(["Chapter 1: Thermodynamics", "Heat flows."])),
                          ("photo.pdf", b"\x89PNG fake"), ("resume.txt", b"hello")]:
        res = client.post(f"/api/v1/skill-analysis/sessions/{sid}/resume", headers=headers,
                          files={"file": (name, content, "application/octet-stream")})
        assert res.status_code == 422
        assert res.json()["detail"] == "Invalid document, try again to upload the resume."
    session = client.get(f"/api/v1/skill-analysis/sessions/{sid}", headers=headers).json()
    assert session["has_resume"] is False and session["resume_profile"] is None


# ---------------------------------------------------------------- skills summary (no LLM)
def test_agent_summarises_skills_from_evidence():
    brief = resume_agent.run(docx(AI_ENGINEER), "a.docx").profile["skills_brief"]
    by_skill = {s["skill"]: s for s in brief["skills"]}
    # Used at work AND certified -> Advanced.
    assert by_skill["Machine Learning"]["level"] == "Advanced"
    assert by_skill["Machine Learning"]["brief"] == (
        "Used at TCS as Machine Learning Engineer; certified: AWS Certified Machine Learning Specialty.")
    assert by_skill["LangChain"]["brief"] == "Used at Infosys as AI Engineer."
    assert by_skill["LangChain"]["level"] == "Intermediate"
    assert by_skill["LangGraph"]["brief"] == "Built into project: Agentic Interview Bot."
    # Strongest first; only-listed skills come last and say how to prove them.
    levels = [s["level"] for s in brief["skills"]]
    assert levels == sorted(levels, key=lambda l: {"Advanced": 0, "Intermediate": 1, "Beginner": 2}[l])
    assert brief["overview"].startswith("You have ")
    assert "Generative AI" in brief["strongest_areas"]
    assert brief["source"] == "resume_agent"


def test_listed_only_skill_is_beginner():
    lines = AI_ENGINEER + ["SKILLS", "Rust"]
    brief = resume_agent.run(docx(lines), "a.docx").profile["skills_brief"]
    profile_skills = resume_agent.run(docx(lines), "a.docx").profile["all_skills"]
    assert "Rust" in profile_skills
    assert brief["level_counts"]["Beginner"] >= 1
    beginners = [s for s in brief["skills"] if s["level"] == "Beginner"]
    assert all(s["brief"] == "Listed only. Add a project or work example that uses it." for s in beginners)


def test_upload_response_carries_summary(client):
    headers, sid = _session(client)
    res = client.post(f"/api/v1/skill-analysis/sessions/{sid}/resume", headers=headers,
                      files={"file": ("ananya.docx", docx(AI_ENGINEER), DOCX)})
    brief = res.json()["resume_profile"]["skills_brief"]
    assert brief["skills"] and brief["overview"]
