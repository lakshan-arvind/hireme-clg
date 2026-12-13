"""Runs the API in Supabase mode against an in-memory fake of PostgREST, Auth and Storage.

This checks the document->table mapping, filter/sort translation, token
verification and private storage flow without needing a live Supabase project.
"""
import copy
import uuid
from io import BytesIO

import pytest
from docx import Document
from fastapi.testclient import TestClient

from app.config import settings
from app.database import db
from app.db.supabase_client import SupabaseError
from main import app


def _docx(lines):
    doc = Document()
    for line in lines:
        doc.add_paragraph(line)
    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


RESUME = _docx([
    "Rahul Sharma",
    "student@hireme.ai | +91 98765 43210",
    "Professional Summary",
    "Python developer with FastAPI, React, Docker, and Machine Learning experience.",
    "Education",
    "B.Tech Computer Science CGPA 8.7 2022 - 2026",
    "Experience",
    "AI Engineering Intern at TechCorp Labs",
    "Built scalable REST APIs and improved model accuracy by 14%",
    "Skills",
    "Python, React, FastAPI, Docker, SQL",
])
DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


class FakeSupabase:
    """Just enough PostgREST / GoTrue / Storage behaviour for the backend."""

    UUID_COLUMNS = {"id", "user_id", "student_id", "company_id", "opportunity_id"}

    def __init__(self):
        self.tables: dict[str, dict[str, dict]] = {}
        self.auth_users: dict[str, dict] = {}
        self.sessions: dict[str, str] = {}
        self.objects: dict[str, bytes] = {}

    # ---------------------------------------------------------- PostgREST
    def _rows(self, table):
        return self.tables.setdefault(table, {})

    @staticmethod
    def _value(row, column):
        if column.startswith("data->>"):
            value = (row.get("data") or {}).get(column[len("data->>"):])
            if isinstance(value, bool):
                return "true" if value else "false"
            return None if value is None else str(value)
        value = row.get(column)
        if isinstance(value, bool):
            return "true" if value else "false"
        return None if value is None else str(value)

    def _match(self, row, filters):
        for column, op in filters:
            actual = self._value(row, column)
            if op == "is.null":
                if actual is not None:
                    return False
            elif op.startswith("eq."):
                expected = op[3:]
                if column in self.UUID_COLUMNS:
                    uuid.UUID(expected)  # PostgREST would reject a non-UUID here
                if actual != expected:
                    return False
            else:
                raise AssertionError(f"unexpected filter {column}={op}")
        return True

    @staticmethod
    def _split(params):
        filters, opts = [], {}
        for key, value in params:
            if key in ("select", "order", "offset", "limit"):
                opts[key] = value
            else:
                filters.append((key, value))
        return filters, opts

    async def select(self, table, params, count=False):
        filters, opts = self._split(params)
        rows = [copy.deepcopy(r) for r in self._rows(table).values() if self._match(r, filters)]
        total = len(rows)
        if "order" in opts:
            column, direction = opts["order"].rsplit(".", 1)
            rows.sort(key=lambda r: self._value(r, column) or "", reverse=direction == "desc")
        offset = int(opts.get("offset", 0))
        rows = rows[offset:]
        if "limit" in opts:
            rows = rows[: int(opts["limit"])]
        return rows, (total if count else None)

    async def insert(self, table, rows, upsert=False):
        out = []
        for row in rows:
            row = copy.deepcopy(row)
            row.setdefault("id", str(uuid.uuid4()))
            row.setdefault("data", {})
            for column in self.UUID_COLUMNS & set(row):
                if row[column] is not None:
                    uuid.UUID(str(row[column]))
            existing = self._rows(table).get(row["id"])
            if existing and not upsert:
                raise SupabaseError("duplicate key", 409)
            if table == "profiles":
                for other in self._rows(table).values():
                    if other["email"] == row.get("email") and other["id"] != row["id"]:
                        raise SupabaseError("duplicate email", 409)
            merged = {**(existing or {}), **row}
            self._rows(table)[row["id"]] = merged
            out.append(copy.deepcopy(merged))
        return out

    async def update(self, table, params, values):
        filters, _ = self._split(params)
        out = []
        for row in self._rows(table).values():
            if self._match(row, filters):
                row.update(copy.deepcopy(values))
                out.append(copy.deepcopy(row))
        return out

    async def delete(self, table, params):
        filters, _ = self._split(params)
        doomed = [rid for rid, row in self._rows(table).items() if self._match(row, filters)]
        return [self._rows(table).pop(rid) for rid in doomed]

    # --------------------------------------------------------------- Auth
    async def admin_create_user(self, email, password, metadata):
        if any(u["email"] == email for u in self.auth_users.values()):
            raise SupabaseError("A user with this email address has already been registered", 422)
        user = {"id": str(uuid.uuid4()), "email": email, "password": password, "user_metadata": metadata}
        self.auth_users[user["id"]] = user
        # Mimic the on_auth_user_created trigger.
        await self.insert("profiles", [{
            "id": user["id"], "email": email, "name": metadata.get("name", ""),
            "role": metadata.get("role", "student"), "data": {},
        }])
        return user

    async def admin_delete_user(self, user_id):
        self.auth_users.pop(user_id, None)

    async def sign_in_with_password(self, email, password):
        user = next((u for u in self.auth_users.values() if u["email"] == email), None)
        if not user or user["password"] != password:
            raise SupabaseError("Invalid login credentials", 400)
        token = f"sb-{uuid.uuid4().hex}"
        self.sessions[token] = user["id"]
        return {"access_token": token, "refresh_token": f"r-{token}", "expires_in": 3600, "user": user}

    async def refresh_session(self, refresh_token):
        user_id = self.sessions.get(refresh_token.removeprefix("r-"))
        if not user_id:
            raise SupabaseError("Invalid Refresh Token", 400)
        token = f"sb-{uuid.uuid4().hex}"
        self.sessions[token] = user_id
        return {"access_token": token, "refresh_token": f"r-{token}", "user": self.auth_users[user_id]}

    async def get_auth_user(self, token):
        if token not in self.sessions:
            raise SupabaseError("invalid JWT", 401)
        return self.auth_users[self.sessions[token]]

    async def sign_out(self, token):
        self.sessions.pop(token, None)

    # ------------------------------------------------------------ Storage
    async def upload_object(self, bucket, path, content, content_type):
        self.objects[f"{bucket}/{path}"] = content

    async def download_object(self, bucket, path):
        if f"{bucket}/{path}" not in self.objects:
            raise SupabaseError("Object not found", 404)
        return self.objects[f"{bucket}/{path}"]

    async def create_signed_url(self, bucket, path, expires_in=300, download=None):
        url = f"https://fake.supabase.co/storage/v1/object/sign/{bucket}/{path}?token=t"
        return url + ("&download=" + download if download is not None else "")

    async def close(self):
        return None


@pytest.fixture
def fake(monkeypatch):
    fake = FakeSupabase()
    for target in (
        "app.db.collections.supabase",
        "app.services.auth_service.supabase",
        "app.services.resume_storage.supabase",
        "app.db.supabase_client.supabase",
    ):
        monkeypatch.setattr(target, fake)
    monkeypatch.setattr(settings, "SUPABASE_URL", "https://fake.supabase.co")
    monkeypatch.setattr(settings, "SUPABASE_SERVICE_ROLE_KEY", "service-role")
    monkeypatch.setattr(settings, "SUPABASE_JWT_SECRET", "")
    db.use_local = False
    yield fake
    db.use_local = True


@pytest.fixture
def client(fake):
    with TestClient(app) as c:
        yield c


def _login(client, email, password, role):
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password, "role": role})
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_health_reports_supabase(client):
    assert client.get("/health").json()["database"] == "supabase"


def test_seeded_users_are_supabase_auth_users(client, fake):
    emails = {u["email"] for u in fake.auth_users.values()}
    assert {"student@hireme.ai", "company@hireme.ai"} <= emails
    profiles = fake.tables["profiles"].values()
    student = next(p for p in profiles if p["email"] == "student@hireme.ai")
    assert student["role"] == "student"
    assert "password_hash" not in student["data"]
    assert student["data"]["college"] == "IIT Bombay"


def test_register_login_refresh_and_profile_update(client, fake):
    reg = client.post("/api/v1/auth/register", json={
        "name": "Asha", "email": "asha@example.com", "password": "asha12345", "role": "student", "college": "SSEC",
    })
    assert reg.status_code == 201, reg.text
    body = reg.json()
    assert body["refresh_token"]
    headers = {"Authorization": f"Bearer {body['access_token']}"}

    me = client.get("/api/v1/auth/me", headers=headers).json()["user"]
    assert me["college"] == "SSEC" and me["role"] == "student"

    patched = client.patch("/api/v1/auth/me", headers=headers, json={"skills": ["Python", "SQL"], "phone": "123"})
    assert patched.status_code == 200
    row = fake.tables["profiles"][me["id"]]
    assert row["data"]["skills"] == ["Python", "SQL"]
    assert row["name"] == "Asha"

    refreshed = client.post("/api/v1/auth/refresh", json={"refresh_token": body["refresh_token"]})
    assert refreshed.status_code == 200
    assert refreshed.json()["user"]["id"] == me["id"]

    assert client.post("/api/v1/auth/register", json={
        "name": "Asha", "email": "asha@example.com", "password": "asha12345", "role": "student",
    }).status_code == 400
    assert client.post("/api/v1/auth/login", json={
        "email": "asha@example.com", "password": "asha12345", "role": "company",
    }).status_code == 401
    assert client.get("/api/v1/auth/me", headers={"Authorization": "Bearer forged"}).status_code == 401


def test_recruitment_flow_on_tables(client, fake):
    company = _login(client, "company@hireme.ai", "company123", "company")
    student = _login(client, "student@hireme.ai", "student123", "student")
    other = _login(client, "laks@gmail.com", "laks@2006", "student")

    job = client.post("/api/v1/opportunities/jobs", headers=company, json={
        "title": "Backend Engineer", "description": "FastAPI services",
        "required_skills": ["Python", "FastAPI"], "opportunity_type": "job",
    })
    assert job.status_code == 200, job.text
    job_id = job.json()["job_id"]
    row = fake.tables["jobs"][job_id]
    assert row["status"] == "Active" and row["title"] == "Backend Engineer"
    assert row["data"]["required_skills"] == ["Python", "FastAPI"]

    listed = client.get("/api/v1/opportunities/jobs", headers=student).json()
    assert any(j["id"] == job_id for j in listed["opportunities"])
    assert listed["total"] >= 1
    assert client.get("/api/v1/opportunities/jobs/not-a-uuid").status_code == 404

    start = client.post("/api/v1/applications/start", headers=student, json={
        "opportunity_id": job_id, "name": "Rahul Sharma", "email": "student@hireme.ai", "technical_skills": ["Python"],
    })
    assert start.status_code == 200, start.text
    app_id = start.json()["application_id"]

    up = client.post(
        f"/api/v1/applications/{app_id}/upload-resume", headers=student,
        files={"file": ("resume.docx", RESUME, DOCX)},
    )
    assert up.status_code == 200, up.text
    app_row = fake.tables["applications"][app_id]
    assert app_row["stage"] == "Visited" and app_row["student_id"]
    assert app_row["data"]["timeline"][0]["status"] == "Visited"
    assert fake.tables["jobs"][job_id]["data"]["applicants_count"] == 1
    assert any(k.startswith("resumes/") for k in fake.objects)

    company_apps = client.get("/api/v1/applications/company", headers=company).json()
    assert [a["id"] for a in company_apps["applications"]] == [app_id]

    stage = client.patch(f"/api/v1/applications/{app_id}/stage", headers=company, json={"stage": "Interview"})
    assert stage.status_code == 200
    assert fake.tables["applications"][app_id]["stage"] == "Interview"
    assert len(fake.tables["applications"][app_id]["data"]["timeline"]) == 2

    assert client.get(f"/api/v1/applications/{app_id}/report", headers=other).status_code == 403
    resume = client.get(f"/api/v1/applications/{app_id}/resume", headers=company)
    assert resume.status_code == 200 and resume.content == RESUME

    notes = client.get("/api/v1/notifications", headers=student).json()
    assert notes["unread_count"] >= 1
    client.patch("/api/v1/notifications/read-all", headers=student)
    assert client.get("/api/v1/notifications", headers=student).json()["unread_count"] == 0

    mine = client.get("/api/v1/applications/my", headers=student).json()["applications"]
    assert mine[0]["status"] == "Interview"

    closed = client.patch(f"/api/v1/opportunities/jobs/{job_id}", headers=company, json={"status": "Closed"})
    assert closed.status_code == 200
    assert fake.tables["jobs"][job_id]["status"] == "Closed"
    removed = client.delete(f"/api/v1/opportunities/jobs/{job_id}", headers=company)
    assert removed.status_code == 200 and fake.tables["jobs"][job_id]["status"] == "Deleted"  # history kept


def test_profile_resume_uses_private_storage(client, fake):
    student = _login(client, "student@hireme.ai", "student123", "student")
    up = client.post("/api/v1/students/resume/upload", headers=student, files={"file": ("cv.docx", RESUME, DOCX)})
    assert up.status_code == 200, up.text
    info = up.json()["file"]
    assert info["preview_url"].startswith("https://fake.supabase.co/storage/v1/object/sign/resumes/")
    assert "download=cv.docx" in info["download_url"]

    row = next(iter(fake.tables["resumes"].values()))
    assert row["parse_status"] == "parsed"
    assert row["storage_path"].startswith(row["user_id"] + "/")
    assert row["data"]["analysis"]["technical_skills"]

    fetched = client.get("/api/v1/students/resume", headers=student).json()
    assert fetched["has_resume"] and fetched["file"]["id"] == row["id"]
    assert client.post("/api/v1/students/resume/reanalyze", headers=student).status_code == 200
