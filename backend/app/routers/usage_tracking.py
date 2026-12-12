"""Per-assessment LLM usage: counts each request's calls and tokens onto the stored running total."""
from fastapi import Depends, Request

from app.database import get_database
from app.dependencies import require_roles
from app.services import llm_usage


def track_usage(collection: str, id_param: str):
    """Dependency factory. Attach with scope="function" so the total is saved before the response is
    sent; saving after it would race with the student's next request."""

    async def dependency(request: Request, user=Depends(require_roles("student"))):
        with llm_usage.scope() as usage:
            yield usage
        summary = usage.summary()
        if not summary["calls"]:
            return
        db = await get_database()
        query = {"_id": str(request.path_params[id_param]), "student_id": user["id"]}
        doc = await getattr(db, collection).find_one(query)
        if doc:
            await getattr(db, collection).update_one(
                query, {"$set": {"llm_usage": llm_usage.merge(doc.get("llm_usage"), summary)}})

    return dependency
