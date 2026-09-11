from motor.motor_asyncio import AsyncIOMotorClient
import logging

from app.config import settings

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    use_local: bool = False

db = Database()


async def get_database():
    if db.use_local:
        from app.services.local_store import local_db
        return local_db

    if db.client is None:
        try:
            db.client = AsyncIOMotorClient(
                settings.MONGODB_URL,
                serverSelectionTimeoutMS=10000,
            )
            await db.client.admin.command("ping")
            logger.info("Connected to MongoDB at %s", settings.DATABASE_NAME)
        except Exception as exc:
            using_atlas = "mongodb+srv" in settings.MONGODB_URL or "mongodb.net" in settings.MONGODB_URL
            allow_fallback = settings.MONGODB_FALLBACK_LOCAL or settings.ENVIRONMENT != "production"
            if using_atlas and not allow_fallback:
                logger.error("MongoDB Atlas connection failed: %s", exc)
                raise RuntimeError(
                    "Could not connect to MongoDB Atlas. Check MONGODB_URL, network access, and credentials."
                ) from exc
            logger.warning(
                "MongoDB unavailable (%s), using local JSON store fallback. Set MONGODB_URL or fix Atlas to persist data.",
                exc,
            )
            db.use_local = True
            db.client = None
            from app.services.local_store import local_db
            return local_db

    return db.client[settings.DATABASE_NAME]


async def close_database():
    if db.client:
        db.client.close()
