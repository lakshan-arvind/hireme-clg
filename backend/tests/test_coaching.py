"""P2: communication coaching. Speech measures, the report section, and the audio endpoint."""
from app.agents import coaching_agent as ca
from app.config import settings
from test_skill_analysis import _resume_bytes, _student_token, client  # noqa: F401 - client is a fixture

WORDS = [  # "So, um, I built it ... [4 s pause] ... uh, I I designed, like, the API"
    ["So,", 0.4, 0.6], ["um,", 0.7, 1.0], ["I", 1.1, 1.2], ["built", 1.2, 1.5], ["it.", 1.5, 1.8],
    ["Uh,", 5.9, 6.1], ["I", 6.2, 6.3], ["I", 6.4, 6.5], ["designed,", 6.5, 7.0], ["like,", 7.1, 7.3],
    ["the", 7.4, 7.5], ["API.", 7.5, 8.0],
]


def test_speech_metrics_from_word_timings():
    m = ca.speech_metrics(WORDS, 8.5, wait_ms=2000)
    assert m["fillers"] == {"um": 1, "uh": 1, "like": 1}
    assert m["repeats"] == ["i i"]
    assert m["long_pauses"] == 1 and m["longest_pause"] == 4.1
    assert m["think_seconds"] == 2.4                      # 2 s before recording + 0.4 s before the first word
    assert m["wpm"] == round(12 / (7.6 / 60))


def test_like_is_only_a_filler_between_commas_and_hedges_are_counted():
    m = ca.text_metrics("I like Python. It was, like, slow and I kind of fixed it, I guess.")
    assert m["fillers"] == {"like": 1}
    assert m["hedges"] == 2


def _turn(answer, speech=None, gaze=None, score=70):
    return {"question": "Tell me about a project.", "answer": answer, "score": score,
            **({"speech": speech} if speech else {}), **({"gaze": gaze} if gaze else {})}


def test_report_cards_targets_and_tips():
    fast = ca.speech_metrics([[f"w{i}", i * 0.3, i * 0.3 + 0.2] for i in range(200)], 61)  # about 200 wpm
    report = ca.build([_turn("x " * 200, fast, {"ticks": 60, "facing": 30}), _turn("Short answer here.")],
                      gaze={"glasses": True, "rounds": {"coding": {"ticks": 100, "facing": 70, "longest_away": 6}}},
                      previous={"fillers_per_min": 5.0, "wpm": 150, "avg_words": 90, "eye_contact": 40})
    cards = {c["id"]: c for c in report["cards"]}
    assert cards["pace"]["status"] == "work_on" and "Slow down" in cards["pace"]["tip"]
    assert cards["eye_contact"]["value"] == 50 and cards["eye_contact"]["status"] == "work_on"
    assert "glasses" in cards["eye_contact"]["note"]
    assert cards["focus_coding"]["status"] == "info"
    assert len(report["top_tips"]) <= 3 and report["top_tips"]
    assert report["spoken_answers"] == 1
    assert any(p["label"] == "Speaking pace" for p in report["progress"])
    assert all(word not in str(report).lower() for word in ("nervous", "emotion", "anxious", "confident person"))


def test_signed_measures_cannot_be_altered():
    m = ca.speech_metrics(WORDS, 8.5)
    sig = ca.sign("secret", "s1", m)
    assert ca.verify("secret", "s1", m, sig)
    assert not ca.verify("secret", "s2", m, sig)               # another session
    assert not ca.verify("secret", "s1", {**m, "filler_count": 0}, sig)
    assert ca.browser_metrics({"seconds": 9999, "wait_ms": -5, "wpm": 140}) == {"source": "browser", "seconds": 600.0,
                                                                                 "wait_ms": 0}


def _to_interview(client):
    headers = {"Authorization": f"Bearer {_student_token(client)}"}
    sid = client.post("/api/v1/skill-analysis/sessions", headers=headers).json()["session_id"]
    client.patch(f"/api/v1/skill-analysis/sessions/{sid}/interests", headers=headers,
                 json={"interests": ["Full-Stack Web Development"], "target_roles": ["Software Engineer"]})
    files = {"file": ("resume.docx", _resume_bytes(),
                      "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
    client.post(f"/api/v1/skill-analysis/sessions/{sid}/resume", headers=headers, files=files)
    assessment = client.post(f"/api/v1/skill-analysis/sessions/{sid}/generate-assessment", headers=headers).json()["assessment"]
    client.post(f"/api/v1/skill-analysis/sessions/{sid}/submit/mcq", headers=headers,
                json={"answers": {q["id"]: 0 for q in assessment["mcq"]}})
    client.post(f"/api/v1/skill-analysis/sessions/{sid}/submit/coding", headers=headers,
                json={"answers": {q["id"]: "def f():\n    return 1\n" for q in assessment.get("coding", [])}})
    return sid, headers


def test_audio_is_transcribed_deleted_and_measures_travel_signed(client, monkeypatch, tmp_path):
    seen = []

    def fake_transcribe(path):
        seen.append(path)
        return {"text": " ".join(w[0] for w in WORDS), "words": WORDS, "duration": 8.5}
    monkeypatch.setattr("app.services.transcription.transcribe", fake_transcribe)
    sid, headers = _to_interview(client)
    base = f"/api/v1/skill-analysis/sessions/{sid}"

    up = client.post(f"{base}/interview/audio", headers=headers, data={"wait_ms": "1500"},
                     files={"audio": ("a.webm", b"\x1aE\xdf\xa3fake", "audio/webm")})
    assert up.status_code == 200
    speech, sig = up.json()["speech"], up.json()["sig"]
    assert speech["fillers"]["um"] == 1
    import os
    assert seen and not os.path.exists(seen[0])                 # the recording is gone

    answer = "So, um, I built it. Uh, I I designed, like, the API for the placement portal with FastAPI."
    gaze = {"answer": {"ticks": 20, "facing": 15}, "rounds": {"mcq": {"ticks": 50, "facing": 48}}, "glasses": False}
    rough = "so um I build it uh I designed like the a p i"   # the browser's live recognition
    client.post(f"{base}/interview/respond", headers=headers,
                json={"transcript": rough, "speech": speech, "speech_sig": sig, "gaze": gaze})
    # A tampered measure is dropped; only the recording length is trusted.
    forged = {**speech, "filler_count": 0, "seconds": 30}
    client.post(f"{base}/interview/respond", headers=headers,
                json={"transcript": answer + " More detail.", "speech": forged, "speech_sig": sig})
    from app.database import get_database
    import asyncio

    async def load():
        return await (await get_database()).skill_analysis_sessions.find_one({"_id": sid})
    doc = asyncio.run(load())
    turns = [t for t in doc["interview_transcript"] if t.get("score") is not None]
    assert turns[0]["speech"]["source"] == "whisper" and turns[0]["gaze"] == {"ticks": 20, "facing": 15}
    assert turns[0]["answer"] == speech["text"]                 # Aria read Whisper's text, not the rough draft
    assert turns[1]["speech"] == {"source": "browser", "seconds": 30.0, "wait_ms": 0}

    report = None
    for _ in range(14):
        r = client.post(f"{base}/interview/respond", headers=headers,
                        json={"transcript": "I designed the API and cut page load from 4 s to 800 ms."}).json()
        if r["interview"].get("completed"):
            report = r["report"]
            break
    assert report and report["coaching"]["cards"]
    assert report["coaching"]["per_answer"][0]["spoken"] is True
    assert {c["id"] for c in report["coaching"]["cards"]} >= {"length", "fillers", "hedging", "eye_contact"}


def test_audio_is_refused_outside_the_interview_and_when_too_large(client, monkeypatch):
    headers = {"Authorization": f"Bearer {_student_token(client)}"}
    sid = client.post("/api/v1/skill-analysis/sessions", headers=headers).json()["session_id"]
    r = client.post(f"/api/v1/skill-analysis/sessions/{sid}/interview/audio", headers=headers,
                    files={"audio": ("a.webm", b"x", "audio/webm")})
    assert r.status_code == 409
    sid, headers = _to_interview(client)
    monkeypatch.setattr(settings, "MAX_ANSWER_AUDIO_MB", 0)
    r = client.post(f"/api/v1/skill-analysis/sessions/{sid}/interview/audio", headers=headers,
                    files={"audio": ("a.webm", b"xx", "audio/webm")})
    assert r.status_code == 413
