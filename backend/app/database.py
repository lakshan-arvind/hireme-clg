from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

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
                serverSelectionTimeoutMS=3000,
            )
            await db.client.admin.command("ping")
        except Exception:
            db.use_local = True
            db.client = None
            from app.services.local_store import local_db
            return local_db

    return db.client[settings.DATABASE_NAME]


async def close_database():
    if db.client:
        db.client.close()
