from bson import ObjectId


def oid(value: str):
    """Return ObjectId or string id for local store compatibility."""
    try:
        return ObjectId(value)
    except Exception:
        return value
