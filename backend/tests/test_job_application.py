"""J1-J5: job description JSON, resume vs job match, 60/40 questions, job interview, company pipeline."""
from pathlib import Path

from app.agents import coverage, jd_agent, job_match_agent as jm
from app.agents.resume_agent import ResumeAgent
from app.services import job_pipeline
from test_recruitment import _auth, _login, client, make_docx_bytes  # noqa: F401 - client is a fixture

JD_TEXT = (Path(__file__).parent / "fixtures" / "ai_engineer_jd.md").read_text(encoding="utf-8")

KNOWS = """Ananya Rao
ananya.rao@example.com | +91 98450 12345 | Hyderabad
Summary
Final-year computer science student looking for an AI engineering role.
Education
B.Tech in Computer Science, Anna University, 2021 - 2025, CGPA 8.4
Skills
Python, FastAPI, SQL, DBMS, Machine Learning
Projects
Chat app - a simple app using FastAPI and React
Certifications
Python for Everybody (Coursera)
"""
BUILT = """Ravi Kumar
Skills: Python, FastAPI, SQL, PyTorch, LangChain, Docker, AWS
Experience
AI Engineer at Infosys (Jan 2023 - Present)
- Developed the backend using FastAPI and deployed it on AWS with Docker, serving 50k requests/day
- Built a RAG assistant with LangChain and FAISS that cut support tickets by 30%
"""


def _jd():
    return jd_agent.rule_extract(JD_TEXT)


# ------------------------------------------------------------------ J1
def test_the_sample_job_description_becomes_the_agreed_json():
    jd = _jd()
    assert jd["job_title"] == "AI Engineer" and jd["employment_type"] == "Full-Time"
    assert jd["experience_required"]["minimum_years"] == 2 and jd["experience_required"]["maximum_years"] == 4
    assert jd["salary"] == {"currency": "INR", "minimum_lpa": 10, "maximum_lpa": 17}
    assert jd["location"] == ["Bangalore", "Chennai", "Hyderabad", "Pune"]
    tech = jd["technical_requirements"]
    assert tech["programming_languages"] == ["Python", "SQL"]
    assert {"TensorFlow", "PyTorch", "Scikit-learn"} <= set(tech["machine_learning"])
    assert {"Retrieval-Augmented Generation", "LangChain", "LangGraph", "LlamaIndex"} <= set(tech["generative_ai"])
    assert tech["vector_databases"] == ["FAISS", "Pinecone", "ChromaDB"]
    assert {"AWS", "Azure", "Google Cloud Platform", "Docker"} == set(tech["cloud_and_deployment"])
    assert jd["qualifications"]["minimum_education"] == "Bachelor's Degree"
    assert "Computer Science" in jd["qualifications"]["specializations"]
    assert len(jd["responsibilities"]) == 7 and len(jd["preferred_qualifications"]) == 5
    assert jd["candidate_expectations"] and "end-to-end" in " ".join(jd["experience_requirements"])
    # "such as FAISS, Pinecone, or ChromaDB": one is enough
    assert ["FAISS", "Pinecone", "ChromaDB"] in jd["alternatives"] and "vector_databases" in jd["any_of"]
    assert ["LangChain", "LangGraph", "LlamaIndex"] in jd["alternatives"]
    assert ["AWS", "Azure", "Google Cloud Platform"] in jd["alternatives"]


def test_skills_the_ai_invents_are_dropped():
    jd = jd_agent.clean({"technical_requirements": {"languages": ["Python", "Rust", "RAG"]}}, "We use Python and RAG.")
    assert jd["technical_requirements"] == {"languages": ["Python", "Retrieval-Augmented Generation"]}


def test_the_job_fields_come_from_the_json():
    f = jd_agent.job_fields(_jd())
    assert f["title"] == "AI Engineer" and f["salary"] == "₹10–17 LPA"
    assert "FastAPI" in f["required_skills"] and f["skill_requirements"]["experience"] == "2-4 years"
    assert "Kubernetes" in f["skill_requirements"]["preferred_skills"]


# ------------------------------------------------------------------ J2
def _match(text, declared=None):
    jd = _jd()
    return jm.match(jd, jd_agent.requirement_groups(jd), ResumeAgent().extract(text), text, declared)


def test_scenario_1_built_is_not_the_same_as_listed():
    knows, built = _match(KNOWS)["skills"], _match(BUILT)["skills"]
    assert knows["SQL"]["level"] == "listed" and knows["FastAPI"]["level"] == "used"
    assert built["FastAPI"]["level"] == "proven" and "50k requests" in built["FastAPI"]["evidence"]
    assert built["LangChain"]["level"] == "proven"


def test_scenario_2_dbms_is_a_foundation_for_vector_databases():
    m = _match(KNOWS)
    vector = next(g for g in m["groups"] if g["id"] == "vector_databases")
    assert vector["status"] == "related" and vector["units"][0]["via"] == "DBMS"
    assert "FAISS (via DBMS)" in m["related_skills"]


def test_a_low_match_is_flagged_but_a_strong_resume_is_not():
    low, good = _match(KNOWS), _match(BUILT)
    assert low["low_match"] and low["verdict"] == "Low match" and "Docker" in low["missing"]
    assert not good["low_match"] and good["score"] > low["score"]


def test_declared_skills_count_once_the_candidate_says_they_forgot_them():
    before, after = _match(KNOWS), _match(KNOWS, declared=["Docker"])
    assert "Docker" in before["missing"] and "Docker" not in after["missing"]
    assert after["skills"]["Docker"]["where"] == "declared"


# ------------------------------------------------------------------ J3
def test_questions_are_60_percent_job_and_40_percent_resume():
    plan = jm.plan_focus(_match(BUILT), 10)
    assert plan["split"] == {"job": 7, "resume": 3} or plan["split"]["job"] >= 6
    assert sum(s["count"] for s in plan["slots"]) == 10
    by = {s["skill"]: s for s in plan["slots"]}
    assert by["FastAPI"]["difficulty"] == "hard"           # proven on the resume: deeper questions
    low = jm.plan_focus(_match(KNOWS), 10)
    job_side = [s for s in low["slots"] if s["side"] == "job"]
    assert any(s["level"] in ("missing", "related") and s["difficulty"] == "easy" for s in job_side)


# ------------------------------------------------------------------ J4
def test_the_interview_asks_the_hiring_need_first_and_mixes_job_and_resume():
    m = _match(BUILT)
    reqs = coverage.build_job(m, _jd(), ResumeAgent().extract(BUILT), hiring_need="shipped RAG to production",
                              company="Acme")
    assert reqs[0]["id"] == "need" and reqs[-1]["id"] == "motivation"
    sides = [r.get("side") for r in reqs[:-1]]
    assert sides.count("job") >= sides.count("resume") > 0
    assert any(r["id"].startswith("claim:") for r in reqs)
    assert any(r["id"] == "delivery" for r in reqs)


# ------------------------------------------------------------------ J5
def test_decisions_and_reasons():
    clean = {"eligible": True, "overall_score": 85, "integrity": {}}
    assert job_pipeline.decide(clean, {"low_match": False}, 65)[0] == "Shortlisted"
    flagged = {**clean, "integrity": {"flagged_for_review": True, "reasons": ["Looking away (4x)"]}}
    stage, reasons = job_pipeline.decide(flagged, None, 65)
    assert stage == "Screening" and "Looking away" in reasons[0]
    assert job_pipeline.decide({**clean, "overall_score": 67}, None, 65)[0] == "Screening"  # borderline
    failed = {"eligible": False, "overall_score": 40, "section_scores": {"mcq": 30, "coding": 50, "interview": 45},
              "skill_results": [{"skill": "FAISS", "percent": 0, "total": 2}]}
    stage, reasons = job_pipeline.decide(failed, {"missing": ["Docker"]}, 65)
    assert stage == "Failed" and "40%" in reasons[0] and "quiz 30%" in reasons[0] and "Docker" in reasons[0]
    assert job_pipeline.normalize({"stage": "Not Shortlisted"}) == "Failed"
    assert job_pipeline.normalize({"stage": "Applied", "assessment": {}}) == "Visited"


def test_claims_are_checked_against_the_test():
    m = _match(BUILT)
    report = {"skill_results": [{"skill": "FastAPI", "percent": 30, "total": 2},
                                {"skill": "Python", "percent": 100, "total": 2}], "details": {"coding": []}}
    claims = {c["skill"]: c for c in job_pipeline.claims(report, m)}
    assert claims["FastAPI"]["verdict"] == "not_supported"      # resume: proven, test: 30%
    assert claims["Python"]["verdict"] == "stronger"            # resume: listed, test: 100%


def _post_ai_job(client, company):
    res = client.post("/api/v1/opportunities/jobs/extract-jd", headers=_auth(company), json={"text": JD_TEXT})
    assert res.status_code == 200, res.text
    jd = res.json()["jd"]
    job = client.post("/api/v1/opportunities/jobs", headers=_auth(company), json={
        "title": "", "description": "", "jd": jd, "hiring_need": "Has shipped a RAG system to production",
        "opportunity_type": "job"})
    assert job.status_code == 200, job.text
    return job.json()["job_id"], job.json()["job"]


def test_the_whole_job_application_through_the_api(client):
    company = _login(client, "company", "company@hireme.ai", "company123")
    student = _login(client, "student", "student@hireme.ai", "student123")
    job_id, job = _post_ai_job(client, company)
    assert job["title"] == "AI Engineer" and "FastAPI" in job["required_skills"] and job["jd"]["any_of"]

    start = client.post("/api/v1/applications/start", headers=_auth(student),
                        json={"opportunity_id": job_id, "name": "Ananya Rao", "email": "student@hireme.ai"})
    app_id = start.json()["application_id"]
    board = client.get("/api/v1/applications/company", headers=_auth(company)).json()["applications"]
    assert next(a for a in board if a["id"] == app_id)["stage"] == "Visited"

    docx = make_docx_bytes(KNOWS.splitlines())
    up = client.post(f"/api/v1/applications/{app_id}/upload-resume", headers=_auth(student),
                     files={"file": ("resume.docx", docx,
                                     "application/vnd.openxmlformats-officedocument.wordprocessingml.document")})
    assert up.status_code == 200, up.text
    m = client.post(f"/api/v1/applications/{app_id}/analyze", headers=_auth(student)).json()
    assert m["low_match"] and "Docker" in m["missing"]

    answers = {req: ("forgot" if req == "Docker" else "dont_know") for req in m["missing"]}
    after = client.post(f"/api/v1/applications/{app_id}/missing-skills", headers=_auth(student),
                        json={"answers": answers}).json()
    assert "Docker" not in after["missing"] and "Docker" in after["guidance"]["forgot"]
    assert after["guidance"]["reminder"] and after["guidance"]["learn"]
    assert all(l["practice"]["page"] == "skill-assessment" for l in after["guidance"]["learn"])

    gen = client.post(f"/api/v1/applications/{app_id}/assessment/generate", headers=_auth(student)).json()
    assert len(gen["mcq"]) >= 6 and all(q.get("side") in ("job", "resume") for q in gen["mcq"])
    assert sum(q["side"] == "job" for q in gen["mcq"]) >= 0.6 * len(gen["mcq"])
    board = client.get("/api/v1/applications/company", headers=_auth(company)).json()["applications"]
    assert next(a for a in board if a["id"] == app_id)["stage"] == "Attended"

    client.post(f"/api/v1/applications/{app_id}/assessment/submit/mcq", headers=_auth(student),
                json={"answers": {q["id"]: 0 for q in gen["mcq"]}})
    iv = client.post(f"/api/v1/applications/{app_id}/assessment/submit/coding", headers=_auth(student),
                     json={"answers": {c["id"]: "def f():\n    return 1\n" for c in gen["coding"]}}).json()["interview"]
    assert iv["question"]
    first = client.post(f"/api/v1/applications/{app_id}/assessment/interview/respond", headers=_auth(student),
                        json={"transcript": "I am Ananya, I built a chat app with FastAPI and React for my college."}).json()
    assert "employer" in first["interview"]["question"].lower() or "rag" in first["interview"]["question"].lower() \
        or first["interview"]["question"]
    report = None
    for _ in range(14):
        r = client.post(f"/api/v1/applications/{app_id}/assessment/interview/respond", headers=_auth(student),
                        json={"transcript": "I used FastAPI routes with SQL queries and tested them with pytest."}).json()
        if r["interview"].get("completed"):
            report = r["report"]
            break
    assert report and report["decision"]["stage"] in ("Failed", "Screening", "Shortlisted")
    assert report["resume_match"]["low_match"] and report["interview_coverage"]
    assert any(c.get("side") == "job" for c in report["interview_coverage"])

    entry = next(a for a in client.get("/api/v1/applications/company", headers=_auth(company)).json()["applications"]
                 if a["id"] == app_id)
    assert entry["stage"] == report["decision"]["stage"]
    assert entry["missing_answers"]["Docker"] == "forgot" and entry["resume_match"]["groups"]
    assert any(i["kind"] == "stage" for i in entry["activity"])
    if entry["stage"] == "Failed":
        assert "pass mark" in entry["not_shortlisted_reason"]

    insights = client.get("/api/v1/applications/company/insights", headers=_auth(company)).json()
    mine = next(j for j in insights["jobs"] if j["job_id"] == job_id)
    assert mine["total"] == 1 and mine["counts"][entry["stage"]] == 1 and "applicant" in mine["headline"]
    notes = client.get("/api/v1/notifications", headers=_auth(company)).json()
    notes = notes.get("notifications", notes) if isinstance(notes, dict) else notes
    assert any("Assessment completed" in n.get("title", "") for n in notes)


def test_editing_a_posting_tells_its_applicants(client):
    company = _login(client, "company", "company@hireme.ai", "company123")
    student = _login(client, "student", "student@hireme.ai", "student123")
    job_id, _ = _post_ai_job(client, company)
    app_id = client.post("/api/v1/applications/start", headers=_auth(student),
                         json={"opportunity_id": job_id, "name": "Ananya", "email": "student@hireme.ai"}).json()["application_id"]
    client.post(f"/api/v1/applications/{app_id}/upload-resume", headers=_auth(student),
                files={"file": ("resume.docx", make_docx_bytes(KNOWS.splitlines()),
                                "application/vnd.openxmlformats-officedocument.wordprocessingml.document")})
    res = client.patch(f"/api/v1/opportunities/jobs/{job_id}", headers=_auth(company),
                       json={"deadline": "2027-01-31", "location": "Remote"})
    assert res.status_code == 200 and res.json()["notified"] == 1
    notes = client.get("/api/v1/notifications", headers=_auth(student)).json()
    notes = notes.get("notifications", notes) if isinstance(notes, dict) else notes
    assert any("updated the posting" in n.get("message", "") and "deadline" in n.get("message", "") for n in notes)


def test_a_plain_paragraph_fills_the_fields_too():
    jd = jd_agent.rule_extract(
        "We are looking for a skilled Backend Engineer based in Bangalore or Pune to build REST APIs with Python "
        "and FastAPI on PostgreSQL, deploy them with Docker on AWS, and work with the frontend team using React. "
        "1-3 years of experience, salary 8-12 LPA. A bachelor's degree is required. React quickly to incidents.")
    assert jd["job_title"] == "Backend Engineer"
    assert jd["location"] == ["Bangalore", "Pune"]
    assert jd["experience_required"]["minimum_years"] == 1 and jd["experience_required"]["maximum_years"] == 3
    assert jd["salary"]["minimum_lpa"] == 8 and jd["salary"]["maximum_lpa"] == 12
    tech = jd["technical_requirements"]
    assert tech["frontend_development"] == ["React"] and "FastAPI" in tech["backend_development"]
    assert {"AWS", "Docker"} <= set(tech["cloud_and_deployment"])
    assert jd["qualifications"]["minimum_education"] == "Bachelor's Degree"
    # "React quickly" at the start of a sentence is the verb, "Go to" too: not skills.
    assert jd_agent.skills_in("React quickly. Go to the office.") == []


def test_the_company_sees_each_evidence_photo_with_what_was_violated(client):
    from test_recruitment import TINY_JPEG, _post_job, _start_with_resume
    company = _login(client, "company", "company@hireme.ai", "company123")
    student = _login(client, "student", "student@hireme.ai", "student123")
    job_id = _post_job(client, company, "Evidence Role")
    app_id = _start_with_resume(client, student, job_id)
    client.post(f"/api/v1/applications/{app_id}/assessment/generate", headers=_auth(student))
    res = client.post(f"/api/v1/applications/{app_id}/assessment/terminate", headers=_auth(student), json={
        "reason": "A mobile phone was seen on camera.", "type": "phone", "step": "mcq",
        "snapshots": [{"src": TINY_JPEG, "kind": "camera", "type": "phone", "at": "2026-12-13T10:00:00Z"}]})
    assert res.status_code == 200, res.text
    entry = next(a for a in client.get("/api/v1/applications/company", headers=_auth(company)).json()["applications"]
                 if a["id"] == app_id)
    photo = entry["evidence"][0]
    assert photo["src"].startswith("data:image/") and photo["label"] == "Mobile phone seen on camera"
    assert photo["outcome"] == "Ended the test" and photo["at"] == "2026-12-13T10:00:00Z"
