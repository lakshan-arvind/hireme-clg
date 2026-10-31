"""MongoDB connection with a local JSON fallback that heals itself.

If Atlas is unreachable when the server starts (flaky network, IP not yet on the
Atlas allow-list, ...) the backend falls back to ``data_store/*.json`` so the app
still works. Previously that choice was permanent for the life of the process, so
accounts that only exist in Atlas (e.g. ones registered from another machine)
failed with "Invalid email or password" until the server was restarted.

Now, while in fallback mode, Atlas is retried in the background (at most every
``RECONNECT_INTERVAL_S`` seconds). Once it answers, the backend switches back to
Atlas and copies over any users that were registered locally in the meantime.
"""
import asyncio
import logging
import time

from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings

logger = logging.getLogger(__name__)

RECONNECT_INTERVAL_S = 30
CONNECT_TIMEOUT_MS = 8000


class Database:
    client: AsyncIOMotorClient = None
    use_local: bool = False
    last_attempt: float = 0.0
    # Only True when *we* fell back after a failed connection. Tests that force
    # use_local=True leave this False so they never reach out to the real cluster.
    auto_reconnect: bool = False
    reconnect_task: asyncio.Task | None = None


db = Database()


def _using_atlas() -> bool:
    url = settings.MONGODB_URL or ""
    return "mongodb+srv" in url or "mongodb.net" in url


def _fallback_allowed() -> bool:
    return bool(getattr(settings, "MONGODB_FALLBACK_LOCAL", False)) or settings.ENVIRONMENT != "production"


async def _connect_primary() -> AsyncIOMotorClient | None:
    """Try to connect + ping MongoDB. Returns a live client or None."""
    db.last_attempt = time.monotonic()
    client = AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=CONNECT_TIMEOUT_MS)
    try:
        await client.admin.command("ping")
        return client
    except Exception as exc:  # noqa: BLE001 - any driver/network error means "not reachable"
        client.close()
        logger.warning("MongoDB ping failed: %s", exc)
        return None


async def _migrate_local_users(client: AsyncIOMotorClient) -> None:
    """Copy users registered while offline into MongoDB (matched by email)."""
    from app.services.local_store import local_db

    target = client[settings.DATABASE_NAME].users
    copied = 0
    async for doc in local_db.users.find({}):
        email = str(doc.get("email", "")).lower()
        if not email or await target.find_one({"email": email}):
            continue
        payload = {k: v for k, v in doc.items() if k != "_id"}
        try:
            await target.insert_one(payload)
            copied += 1
        except Exception as exc:  # noqa: BLE001
            logger.warning("Could not copy local user %s to MongoDB: %s", email, exc)
    if copied:
        logger.info("Copied %d locally registered user(s) to MongoDB", copied)


async def try_reconnect_primary(force: bool = False) -> bool:
    """Leave local fallback mode if MongoDB is reachable again. Returns True when on MongoDB."""
    if not db.use_local:
        return True
    if not db.auto_reconnect:
        return False
    if not force and time.monotonic() - db.last_attempt < RECONNECT_INTERVAL_S:
        return False
    client = await _connect_primary()
    if client is None:
        return False
    try:
        await _migrate_local_users(client)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Local user migration skipped: %s", exc)
    db.client = client
    db.use_local = False
    db.auto_reconnect = False
    logger.info("Reconnected to MongoDB (%s); left local JSON fallback", settings.DATABASE_NAME)
    try:
        from app.seed import ensure_indexes, seed_demo_users

        await ensure_indexes()
        await seed_demo_users()
    except Exception as exc:  # noqa: BLE001
        logger.warning("Post-reconnect seeding failed: %s", exc)
    return True


def _schedule_background_reconnect() -> None:
    if not db.auto_reconnect:
        return
    if db.reconnect_task and not db.reconnect_task.done():
        return
    if time.monotonic() - db.last_attempt < RECONNECT_INTERVAL_S:
        return
    try:
        db.reconnect_task = asyncio.get_running_loop().create_task(try_reconnect_primary())
    except RuntimeError:
        pass


async def get_database():
    if db.use_local:
        _schedule_background_reconnect()
        from app.services.local_store import local_db
        return local_db

    if db.client is None and not (settings.MONGODB_URL or "").strip():
        # No MongoDB configured (e.g. isolated test runs): use the JSON store directly.
        db.use_local = True
        from app.services.local_store import local_db
        return local_db

    if db.client is None:
        client = None
        for attempt in range(2):
            client = await _connect_primary()
            if client is not None:
                break
            if attempt == 0:
                await asyncio.sleep(1)
        if client is not None:
            db.client = client
            logger.info("Connected to MongoDB at %s", settings.DATABASE_NAME)
        else:
            if _using_atlas() and not _fallback_allowed():
                raise RuntimeError(
                    "Could not connect to MongoDB Atlas. Check MONGODB_URL, network access, and credentials."
                )
            logger.warning(
                "MongoDB unavailable, using local JSON store fallback. "
                "Will keep retrying every %ss and switch back automatically.",
                RECONNECT_INTERVAL_S,
            )
            db.use_local = True
            db.auto_reconnect = True
            from app.services.local_store import local_db
            return local_db

    return db.client[settings.DATABASE_NAME]


async def close_database():
    if db.reconnect_task and not db.reconnect_task.done():
        db.reconnect_task.cancel()
    if db.client:
        db.client.close()
