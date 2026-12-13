"""Email-first sign-in with one-time codes: sign-up verification and password reset."""
import asyncio

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.services import account_flow


@pytest.fixture
def client(tmp_path, monkeypatch):
    data_dir = tmp_path / "data_store"
    data_dir.mkdir()
    monkeypatch.setattr("app.services.local_store.DATA_DIR", data_dir)
    monkeypatch.setattr(settings, "SMTP_HOST", "")
    monkeypatch.setattr(settings, "ENVIRONMENT", "development")
    monkeypatch.setattr(settings, "EXPOSE_SIGNIN_CODES", True)  # test server: the code comes back to the test
    account_flow._last_sent.clear()
    from main import app

    with TestClient(app) as c:
        yield c


def _send(client, email, purpose="signup", role=None):
    res = client.post("/api/v1/auth/send-code", json={"email": email, "purpose": purpose, "role": role})
    assert res.status_code == 200, res.text
    return res.json()


def _verify(client, sent, code=None):
    return client.post("/api/v1/auth/verify-code", json={"challenge": sent["challenge"], "code": code or sent["dev_code"]})


def _signup(client, email, password, role="student", name="Test Person"):
    sent = _send(client, email, role=role)
    token = _verify(client, sent).json()["token"]
    return client.post("/api/v1/auth/complete-signup", json={"token": token, "name": name, "password": password})


def test_new_user_verifies_code_then_sets_name_and_password(client):
    email = "First.Timer@Example.com"
    assert client.post("/api/v1/auth/check-email", json={"email": email}).json()["exists"] is False
    sent = _send(client, email, role="company")
    assert len(sent["dev_code"]) == 6 and sent["dev_code"].isdigit()
    assert sent["dev_code"] not in sent["challenge"]

    wrong = "000000" if sent["dev_code"] != "000000" else "111111"
    bad = _verify(client, sent, wrong)
    assert bad.status_code == 400 and "4 attempts left" in bad.json()["detail"]
    ok = _verify(client, sent)
    assert ok.status_code == 200 and ok.json()["purpose"] == "signup" and ok.json()["role"] == "company"
    assert _verify(client, sent).status_code == 400  # a code works once

    token = ok.json()["token"]
    short = client.post("/api/v1/auth/complete-signup", json={"token": token, "name": "Ann", "password": "short"})
    assert short.status_code == 422
    done = client.post("/api/v1/auth/complete-signup", json={"token": token, "name": "  Ann Lee ", "password": "goodpass12"})
    assert done.status_code == 200, done.text
    user = done.json()["user"]
    assert user["name"] == "Ann Lee" and user["email"] == "first.timer@example.com" and user["role"] == "company"
    assert client.post("/api/v1/auth/check-email", json={"email": email}).json() == {"exists": True, "role": "company"}
    replay = client.post("/api/v1/auth/complete-signup", json={"token": token, "name": "B", "password": "goodpass12"})
    assert replay.status_code == 400
    assert client.post("/api/v1/auth/send-code", json={"email": email, "purpose": "signup"}).status_code == 409


def test_too_many_wrong_codes_lock_the_challenge(client):
    sent = _send(client, "guess@example.com")
    wrong = "000000" if sent["dev_code"] != "000000" else "111111"
    for _ in range(4):
        assert _verify(client, sent, wrong).status_code == 400
    assert _verify(client, sent, wrong).status_code == 429
    assert _verify(client, sent).status_code == 400  # even the right code is refused now


def test_forgot_password_with_a_code(client):
    _signup(client, "reset.me@example.com", "firstpass1")
    missing = client.post("/api/v1/auth/send-code", json={"email": "ghost@example.com", "purpose": "reset"})
    assert missing.status_code == 404
    sent = _send(client, "reset.me@example.com", purpose="reset")
    ok = _verify(client, sent)
    assert ok.json()["purpose"] == "reset" and ok.json()["role"] == "student"
    token = ok.json()["token"]
    # A reset token cannot create an account, and a sign-up token cannot reset a password.
    assert client.post("/api/v1/auth/complete-signup", json={"token": token, "name": "X", "password": "x" * 10}).status_code == 400
    res = client.post("/api/v1/auth/reset-password", json={"token": token, "password": "secondpass2"})
    assert res.status_code == 200 and res.json()["access_token"]
    assert client.post("/api/v1/auth/reset-password", json={"token": token, "password": "thirdpass33"}).status_code == 400
    login = lambda pw: client.post("/api/v1/auth/login", json={"email": "reset.me@example.com", "password": pw, "role": "student"})
    assert login("firstpass1").status_code == 401 and login("secondpass2").status_code == 200


def test_resend_cooldown_and_existing_account(client):
    assert client.post("/api/v1/auth/send-code", json={"email": "student@hireme.ai", "purpose": "signup"}).status_code == 409
    _send(client, "busy@example.com")
    again = client.post("/api/v1/auth/send-code", json={"email": "busy@example.com", "purpose": "signup"})
    assert again.status_code == 429


def test_smtp_delivery_never_shows_the_code(client, monkeypatch):
    sent = []
    monkeypatch.setattr(settings, "SMTP_HOST", "smtp.example.com")
    monkeypatch.setattr(account_flow, "_send_smtp", lambda to, subject, text: sent.append((to, subject, text)))
    res = client.post("/api/v1/auth/send-code", json={"email": "mail.me@example.com", "purpose": "signup"})
    assert res.status_code == 200 and "dev_code" not in res.json()
    to, subject, text = sent[0]
    code = subject.split()[0]
    assert to == "mail.me@example.com" and len(code) == 6 and code in text
    assert _verify(client, res.json(), code).status_code == 200


def test_without_email_delivery_the_code_is_never_shown(client, monkeypatch):
    monkeypatch.setattr(settings, "EXPOSE_SIGNIN_CODES", False)
    res = client.post("/api/v1/auth/send-code", json={"email": "nobody.mails@example.com", "purpose": "signup"})
    assert res.status_code == 503 and "dev_code" not in res.text
    assert "not set up" in res.json()["detail"]
    # Test servers can never expose codes in production.
    monkeypatch.setattr(settings, "EXPOSE_SIGNIN_CODES", True)
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    assert account_flow.delivery_method() is None


def test_production_refuses_the_default_secret(client, monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "SMTP_HOST", "smtp.example.com")
    monkeypatch.setattr(account_flow, "_send_smtp", lambda *a: None)
    monkeypatch.setattr(settings, "SECRET_KEY", account_flow.DEFAULT_SECRET)

    async def no_user(email):
        return None

    monkeypatch.setattr(account_flow, "get_user_by_email", no_user)  # production has no local store
    with pytest.raises(account_flow.AuthError) as err:
        asyncio.run(account_flow.send_code("prod@example.com", "signup"))
    assert err.value.status == 503
