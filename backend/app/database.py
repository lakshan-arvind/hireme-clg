"""Database selection.

* **Supabase** (default whenever ``SUPABASE_URL`` and ``SUPABASE_SERVICE_ROLE_KEY``
  are configured): PostgreSQL tables accessed through PostgREST, see
  ``app/db/collections.py`` and ``supabase/migrations``.
* **Local** (offline development / tests only): JSON files in
  ``backend/data_store``. Refused when ``ENVIRONMENT=production``.
"""
import logging

from app.config import settings

logger = logging.getLogger(__name__)


class DatabaseState:
    # Tests set this to True to force the local JSON store.
    use_local: bool = False
    _announced: bool = False


db = DatabaseState()


def using_supabase() -> bool:
    return settings.supabase_enabled and not db.use_local


async def get_database():
    if using_supabase():
        from app.db.collections import supabase_db

        if not db._announced:
            logger.info("Using Supabase PostgreSQL at %s", settings.SUPABASE_URL)
            db._announced = True
        return supabase_db

    if settings.ENVIRONMENT == "production":
        raise RuntimeError(
            "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
        )
    if not db._announced:
        logger.warning(
            "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set - using the local JSON store "
            "(development only)."
        )
        db._announced = True
    from app.services.local_store import local_db

    return local_db


async def close_database():
    if settings.supabase_enabled:
        from app.db.supabase_client import supabase

        await supabase.close()
