"""M9 retention: proctoring evidence is deleted after PROCTORING_RETENTION_DAYS.

Snapshots (camera/screen frames taken when a rule was broken) are the only images kept, and only
until the retention period ends. The event timeline and integrity score stay with the report; no
face data is ever stored (the identity check runs in the browser).
"""
from __future__ import annotations

import asyncio
import logging
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from app.config import settings

logger = logging.getLogger("hireme.retention")
COLLECTIONS = ("skill_analysis_sessions", "applications")
SWEEP_EVERY_HOURS = 12


def _parse(value: Any) -> Optional[datetime]:
    try:
        dt = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except (TypeError, ValueError):
        return None


def _keep(snaps: list, cutoff: datetime) -> list:
    """Snapshots still inside the retention period (undated ones are treated as expired)."""
    return [s for s in snaps or [] if (_parse(s.get("at")) or cutoff) > cutoff]


def purge_doc(doc: dict, cutoff: datetime) -> dict:
    """The $set needed to drop expired snapshots from one document ({} if nothing expired)."""
    updates: dict[str, Any] = {}
    for path in ("proctoring", "termination"):
        block = doc.get(path) or {}
        if block.get("snapshots"):
            kept = _keep(block["snapshots"], cutoff)
            if len(kept) != len(block["snapshots"]):
                updates[path] = {**block, "snapshots": kept}
    report = doc.get("performance_report") or {}
    term = report.get("termination") or {}
    if term.get("snapshots"):
        kept = _keep(term["snapshots"], cutoff)
        if len(kept) != len(term["snapshots"]):
            updates["performance_report"] = {**report, "termination": {**term, "snapshots": kept}}
    return updates


async def purge_expired(db, now: Optional[datetime] = None) -> int:
    """Delete expired evidence everywhere. Returns the number of documents changed."""
    cutoff = (now or datetime.now(timezone.utc)) - timedelta(days=settings.PROCTORING_RETENTION_DAYS)
    changed = 0
    for name in COLLECTIONS:
        collection = getattr(db, name)
        for doc in await collection.find({}).to_list(length=None):
            updates = purge_doc(doc, cutoff)
            if updates:
                await collection.update_one({"_id": doc["_id"]}, {"$set": updates})
                changed += 1
    if changed:
        logger.info("Retention: removed expired proctoring snapshots from %d record(s)", changed)
    return changed


async def retention_loop(get_db) -> None:
    while True:
        try:
            await purge_expired(await get_db())
        except Exception as exc:  # noqa: BLE001 - a failed sweep must not stop the server
            logger.warning("Retention sweep failed: %s", exc)
        await asyncio.sleep(SWEEP_EVERY_HOURS * 3600)
