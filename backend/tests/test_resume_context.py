"""M1 Resume Context Agent: focus skills for the test rounds, and prompt-ready evidence."""
from pathlib import Path

import pytest

from app.agents import resume_agent
from app.agents import resume_context
from app.agents.resume_context import evidence_for, select_focus_skills
from test_resume_agent import AI_ENGINEER, DOCX, _session, client, docx  # noqa: F401

SAMPLE_PDF = Path(__file__).resolve().parents[2] / "frontend" / "e2e" / "fixtures" / "sample-resume.pdf"


@pytest.fixture(scope="module")
def laks():
    return resume_agent.run(SAMPLE_PDF.read_bytes(), "resume.pdf").profile


@pytest.fixture(scope="module")
def ananya():
    return resume_agent.run(docx(AI_ENGINEER), "a.docx").profile


def names(focus):
    return [f["skill"] for f in focus]


def test_ai_interest_picks_ai_skills_from_resume(ananya):
    focus = select_focus_skills(ananya, ["Artificial Intelligence / ML"])
    assert len(focus) == 6
    assert all(f["source"] == "resume" for f in focus)
    # All six come from AI categories, and evidence-backed skills outrank merely listed ones.
    assert all(f["category"] in {"Machine Learning", "Generative AI", "Vector Databases"} for f in focus)
    assert {"LangChain", "Machine Learning"} <= set(names(focus))
    assert [f["level"] for f in focus].count("Beginner") <= 1
    assert "Git" not in names(focus) and "GitHub" not in names(focus)
    top = focus[0]
    assert top["level"] in {"Advanced", "Intermediate"} and top["relevance"] == 1.0
    assert top["evidence"] and "Ananya" not in " ".join(top["evidence"])  # no personal details


def test_interest_changes_the_focus(laks):
    full_stack = names(select_focus_skills(laks, ["Full-Stack Web Development"]))
    cloud = names(select_focus_skills(laks, ["Cloud & DevOps"]))
    assert "React" in full_stack[:3]
    assert {"AWS", "Docker"} <= set(cloud)
    assert full_stack != cloud


def test_unrelated_interest_adds_skills_not_on_resume(ananya):
    focus = select_focus_skills(ananya, ["Mobile Development"])
    added = [f for f in focus if f["source"] == "interest"]
    assert {"React Native", "JavaScript"} <= set(names(added))
    assert all(f["level"] == "Not on resume" and f["evidence"] == [] for f in added)
    assert "Docker" not in names(focus)[:2]


def test_typed_interest_matches_by_meaning(laks):
    focus = select_focus_skills(laks, ["building chatbots with language models"])
    assert focus[0]["skill"] == "Natural Language Processing"


def test_works_without_embeddings(laks, monkeypatch):
    monkeypatch.setattr(resume_context, "_embedding_margins", lambda texts, interests: [None] * len(texts))
    focus = select_focus_skills(laks, ["Full-Stack Web Development"])
    assert "React" in names(focus) and len(focus) == 6


def test_no_resume_falls_back_to_interest_then_default():
    assert names(select_focus_skills(None, ["Cloud & DevOps"]))[:3] == ["Docker", "AWS", "Kubernetes"]
    assert names(select_focus_skills(None, [])) == ["Python", "Problem Solving"]


def test_evidence_lines_are_short_and_specific(ananya, laks):
    lines = evidence_for(ananya, "LangChain")
    assert lines == ["Work: AI Engineer at Infosys - Built a RAG assistant with LangChain and Pinecone"]
    assert evidence_for(laks, "Python")[0].startswith("Work: Software Engineering Intern at Acme Labs (internship)")
    assert evidence_for(laks, "Docker") == ["Listed in the skills section only."]
    assert all(len(line) < 200 for line in evidence_for(laks, "Python"))


def test_upload_returns_focus_and_test_uses_it(client):  # noqa: F811
    headers, sid = _session(client)
    client.patch(f"/api/v1/skill-analysis/sessions/{sid}/interests", headers=headers,
                 json={"interests": ["Artificial Intelligence / ML"], "target_roles": []})
    res = client.post(f"/api/v1/skill-analysis/sessions/{sid}/resume", headers=headers,
                      files={"file": ("a.docx", docx(AI_ENGINEER), DOCX)})
    focus = res.json()["focus_skills"]
    assert len(focus) == 6 and focus[0]["reason"]
    gen = client.post(f"/api/v1/skill-analysis/sessions/{sid}/generate-assessment", headers=headers).json()
    assert gen["assessment"]["focus_skills"][:6] == [f["skill"] for f in focus]
    session = client.get(f"/api/v1/skill-analysis/sessions/{sid}", headers=headers).json()
    assert session["focus_skills"] == focus


def test_focus_is_plain_json(laks):
    """Embedding scores are numpy floats; the API must get plain Python numbers."""
    import json
    for interests in (["Full-Stack Web Development"], ["building chatbots with language models"]):
        focus = select_focus_skills(laks, interests)
        json.dumps(focus)
        assert all(type(f["relevance"]) is float for f in focus)
