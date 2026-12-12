"""M7 Proctoring Agent: warn-then-terminate policy, integrity score, events API, reports."""
from datetime import datetime, timedelta, timezone

from app.routers.proctoring import CONSENT_VERSION
from app.services.proctoring_policy import POLICY, integrity, record
from app.services.retention import purge_doc
from test_resume_agent import _session, client  # noqa: F401  (fixtures)

JPEG = "data:image/jpeg;base64," + "A" * 100


def _apply(types, start=None):
    p, decisions = start, []
    for i, t in enumerate(types):
        p, d = record(p, t, f"2026-12-12T10:00:{i:02d}Z", JPEG)
        decisions.append(d)
    return p, decisions


def test_phone_and_other_person_warn_twice_then_terminate():
    for t in ("phone", "multipleFaces"):
        _, d = _apply([t] * 3)
        assert [x["action"] for x in d] == ["warn", "warn", "terminate"]
        assert d[0]["limit"] == 3 and d[1]["count"] == 2


def test_no_face_allows_more_warnings():
    _, d = _apply(["noFace"] * 5)
    assert [x["action"] for x in d] == ["warn"] * 4 + ["terminate"]


def test_looking_away_and_talking_never_terminate():
    _, d = _apply(["lookingAway"] * 10 + ["speech"] * 10)
    assert {x["action"] for x in d} == {"flag"}


def test_integrity_score_level_and_timeline():
    p, d = _apply(["lookingAway", "speech", "phone"])
    assert d[-1]["integrity"] == 100 - 3 - 3 - 15
    result = integrity(p)
    assert result["score"] == 79 and result["level"] == "Medium" and result["flagged_for_review"]
    assert [e["type"] for e in result["timeline"]] == ["lookingAway", "speech", "phone"]
    assert "Mobile phone seen on camera (1x)" in result["reasons"]
    assert integrity(None) == {**integrity({}), "score": 100} and not integrity(None)["flagged_for_review"]


def test_immediate_termination_counts_in_integrity():
    result = integrity({}, {"type": "tabSwitch", "at": "2026-12-12T10:01:00Z"})
    assert result["score"] == 60 and result["timeline"][-1]["action"] == "terminate"


def test_snapshots_are_capped_and_validated():
    p, _ = _apply(["lookingAway"] * 10)
    assert len(p["snapshots"]) == 6
    p, _ = record({}, "phone", "t", "javascript:alert(1)")
    assert p["snapshots"] == []


def test_events_api_applies_policy_and_report_shows_integrity(client):  # noqa: F811
    h, sid = _session(client)
    url = f"/api/v1/proctoring/skill/{sid}/events"
    assert client.post(url, headers=h, json={"type": "phone"}).status_code == 403  # no consent yet
    assert client.post(f"/api/v1/proctoring/skill/{sid}/consent", headers=h, json={"version": "old"}).status_code == 409
    consent = client.post(f"/api/v1/proctoring/skill/{sid}/consent", headers=h, json={"version": CONSENT_VERSION})
    assert consent.status_code == 200 and consent.json()["retention_days"] == 30
    r1 = client.post(url, headers=h, json={"type": "multipleFaces", "at": "2026-12-12T10:00:00Z", "snapshot": JPEG})
    assert r1.status_code == 200 and r1.json()["action"] == "warn" and r1.json()["integrity"] == 85
    client.post(url, headers=h, json={"type": "lookingAway"})
    assert client.post(url, headers=h, json={"type": "multipleFaces"}).json()["action"] == "warn"
    assert client.post(url, headers=h, json={"type": "multipleFaces"}).json()["action"] == "terminate"
    assert client.post(url, headers=h, json={"type": "selfie"}).status_code == 400
    assert client.post(f"/api/v1/proctoring/skill/not-mine/events", headers=h, json={"type": "phone"}).status_code == 404
    assert client.post(f"/api/v1/proctoring/exam/{sid}/events", headers=h, json={"type": "phone"}).status_code == 404

    import asyncio
    from app.database import get_database
    from app.services.skill_journey_service import finalize_session

    async def report():
        db = await get_database()
        doc = await db.skill_analysis_sessions.find_one({"_id": sid})
        assert doc["proctoring"]["counts"] == {"multipleFaces": 3, "lookingAway": 1}
        assert doc["proctoring"]["consent"]["version"] == CONSENT_VERSION
        return (await finalize_session(doc, []))["integrity"]

    result = asyncio.run(report())
    assert result["score"] == 100 - 45 - 3 and result["level"] == "Low"


def test_policy_matches_the_browser_copy():
    import re
    from pathlib import Path
    js = (Path(__file__).resolve().parents[2] / "frontend/src/components/dashboard/student/skillAssessment/proctoring/policy.js").read_text()
    for t in ("phone", "multipleFaces", "noFace", "lookingAway", "speech", "identityMismatch"):
        m = re.search(rf"{t}: \{{[^}}]*limit: (null|\d+), penalty: (\d+)", js)
        assert m, t
        limit = None if m.group(1) == "null" else int(m.group(1))
        assert (limit, int(m.group(2))) == POLICY[t][1:], t


# ---------------------------------------------------------------- M8 identity
def test_identity_mismatch_is_flagged_never_terminates():
    p, d = _apply(["identityMismatch"] * 4, {"identity": {"captured_at": "2026-12-12T10:00:00Z"}})
    assert {x["action"] for x in d} == {"flag"}
    result = integrity(p)
    assert result["identity"] == {"reference_captured": True, "mismatches": 4, "status": "Flagged for review"}
    assert integrity({"identity": {"captured_at": "t"}})["identity"]["status"] == "Same person throughout"
    assert integrity({})["identity"]["status"] == "Not checked"


def test_identity_endpoint_stores_no_face_data(client):  # noqa: F811
    h, sid = _session(client)
    url = f"/api/v1/proctoring/skill/{sid}/identity"
    assert client.post(url, headers=h).status_code == 403  # consent first
    client.post(f"/api/v1/proctoring/skill/{sid}/consent", headers=h, json={"version": CONSENT_VERSION})
    stored = client.post(url, headers=h, json={"descriptor": [0.1] * 128}).json()["identity"]
    assert set(stored) == {"captured_at", "method"}  # anything sent is ignored; only the time is kept


# ---------------------------------------------------------------- M9 retention
def test_retention_removes_only_expired_snapshots():
    now = datetime(2026, 12, 12, tzinfo=timezone.utc)
    old, new = (now - timedelta(days=31)).isoformat(), (now - timedelta(days=2)).isoformat()
    snap = lambda at: {"src": JPEG, "at": at, "type": "phone"}  # noqa: E731
    doc = {
        "proctoring": {"events": [{"type": "phone"}], "snapshots": [snap(old), snap(new)]},
        "termination": {"reason": "x", "snapshots": [snap(old)]},
        "performance_report": {"overall_score": 50, "termination": {"snapshots": [snap(old), snap(new)]}},
    }
    cutoff = now - timedelta(days=30)
    updates = purge_doc(doc, cutoff)
    assert updates["proctoring"]["snapshots"] == [snap(new)] and updates["proctoring"]["events"] == [{"type": "phone"}]
    assert updates["termination"]["snapshots"] == [] and updates["termination"]["reason"] == "x"
    assert updates["performance_report"]["termination"]["snapshots"] == [snap(new)]
    assert updates["performance_report"]["overall_score"] == 50
    assert purge_doc({"proctoring": {"snapshots": [snap(new)]}}, cutoff) == {}


def test_retention_sweep_over_the_store(client):  # noqa: F811
    import asyncio
    from app.database import get_database
    from app.services.retention import purge_expired

    h, sid = _session(client)
    old = (datetime.now(timezone.utc) - timedelta(days=40)).isoformat()

    async def go():
        db = await get_database()
        await db.skill_analysis_sessions.update_one(
            {"_id": sid}, {"$set": {"proctoring": {"snapshots": [{"src": JPEG, "at": old}]}}})
        changed = await purge_expired(db)
        doc = await db.skill_analysis_sessions.find_one({"_id": sid})
        return changed, doc["proctoring"]["snapshots"]

    assert asyncio.run(go()) == (1, [])
