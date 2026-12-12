"""Proctoring Agent rules: warn-then-terminate policy, integrity score and violation timeline.

The browser runs the detectors (phone, faces, head pose, speech) and sends only small events,
plus a snapshot for violations. This module is the single authority on what each event leads to.

Fairness choices: looking away and speaking are common for innocent reasons (thinking, reading
aloud, a noisy room), so they never end the test. They lower the integrity score and are listed
for a human reviewer. Only clear-cut signals terminate: a phone or another person seen repeatedly,
or leaving the test (tab switch, window, camera, microphone, screen).
"""
from __future__ import annotations

from typing import Any, Optional

# type: (label, terminate_at or None for flag-only, integrity penalty per event)
POLICY: dict[str, tuple[str, Optional[int], int]] = {
    "phone": ("Mobile phone seen on camera", 3, 15),
    "multipleFaces": ("More than one person on camera", 3, 15),
    "noFace": ("Face not visible on camera", 5, 6),
    "lookingAway": ("Looking away from the screen", None, 3),
    "speech": ("Talking during the quiz or coding round", None, 3),
    # M8: the face on camera did not match the reference taken at the start. Flag for review only:
    # lighting, glasses or a camera change can cause it, so it must never end a test on its own.
    "identityMismatch": ("Face did not match the one at the start", None, 20),
    # Immediate terminations reported by the browser.
    "tabSwitch": ("Switched tab / minimised browser", 1, 40),
    "windowBlur": ("Left the test window", 1, 40),
    "camera": ("Camera turned off", 1, 40),
    "microphone": ("Microphone turned off", 1, 40),
    "screen": ("Screen sharing stopped", 1, 40),
}
MAX_EVENTS = 200
MAX_SNAPSHOTS = 6
MAX_SNAPSHOT_CHARS = 200_000
REVIEW_BELOW = 85


def decide(proctoring: dict, event_type: str) -> dict[str, Any]:
    """Count the event and decide the action: warn, flag (no interruption) or terminate."""
    label, terminate_at, _ = POLICY[event_type]
    counts = proctoring.setdefault("counts", {})
    counts[event_type] = counts.get(event_type, 0) + 1
    count = counts[event_type]
    if terminate_at is None:
        action = "flag"
    elif count >= terminate_at:
        action = "terminate"
    else:
        action = "warn"
    return {"type": event_type, "label": label, "count": count, "limit": terminate_at, "action": action}


def record(proctoring: Optional[dict], event_type: str, at: str, snapshot: str = "") -> tuple[dict, dict]:
    """Apply one event to a session's proctoring record. Returns (updated record, decision)."""
    proctoring = dict(proctoring or {})
    proctoring["counts"] = dict(proctoring.get("counts") or {})
    decision = decide(proctoring, event_type)
    events = list(proctoring.get("events") or [])
    if len(events) < MAX_EVENTS:
        events.append({"type": event_type, "label": decision["label"], "at": at[:40],
                       "count": decision["count"], "action": decision["action"]})
    proctoring["events"] = events
    snaps = list(proctoring.get("snapshots") or [])
    if snapshot.startswith("data:image/") and len(snapshot) <= MAX_SNAPSHOT_CHARS:
        snaps = (snaps + [{"type": event_type, "at": at[:40], "src": snapshot, "kind": "camera"}])[-MAX_SNAPSHOTS:]
    proctoring["snapshots"] = snaps
    decision["integrity"] = integrity(proctoring)["score"]
    return proctoring, decision


def integrity(proctoring: Optional[dict], termination: Optional[dict] = None) -> dict[str, Any]:
    """Integrity score 0-100 with a level, the reasons and a timeline for the report."""
    proctoring = proctoring or {}
    counts = dict(proctoring.get("counts") or {})
    timeline = [{k: e.get(k) for k in ("type", "label", "at", "action")} for e in proctoring.get("events") or []]
    if termination and termination.get("type") in POLICY and not counts.get(termination["type"]):
        # Immediate terminations (tab switch, screen stopped...) are reported only with the termination.
        counts[termination["type"]] = 1
        timeline.append({"type": termination["type"], "label": POLICY[termination["type"]][0],
                         "at": termination.get("at", ""), "action": "terminate"})
    penalty = sum(POLICY[t][2] * n for t, n in counts.items() if t in POLICY)
    score = max(0, 100 - penalty)
    level = "High" if score >= REVIEW_BELOW else ("Medium" if score >= 60 else "Low")
    reasons = [f"{POLICY[t][0]} ({n}x)" for t, n in sorted(counts.items(), key=lambda kv: -kv[1]) if t in POLICY and n]
    return {
        "score": score,
        "level": level,
        "flagged_for_review": score < REVIEW_BELOW,
        "reasons": reasons,
        "timeline": sorted(timeline, key=lambda e: e.get("at") or ""),
        "identity": identity_status(proctoring, counts),
        "note": "Automated checks can be wrong. A flag asks a person to review the evidence; it is not a verdict.",
    }


def identity_status(proctoring: dict, counts: dict) -> dict[str, Any]:
    captured = bool((proctoring.get("identity") or {}).get("captured_at"))
    mismatches = counts.get("identityMismatch", 0)
    status = "Not checked" if not captured else ("Flagged for review" if mismatches else "Same person throughout")
    return {"reference_captured": captured, "mismatches": mismatches, "status": status}
