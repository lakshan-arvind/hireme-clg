"""Local JSON document store for offline development and tests (Supabase is the real database)."""
import json
import asyncio
from pathlib import Path
import uuid

import os

# HIREME_DATA_DIR lets test runs use a throwaway store instead of backend/data_store.
DATA_DIR = Path(os.environ.get("HIREME_DATA_DIR") or Path(__file__).resolve().parent.parent.parent / "data_store")
_lock = asyncio.Lock()


def _ensure_dir():
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def _collection_path(name: str) -> Path:
    return DATA_DIR / f"{name}.json"


def _load(name: str) -> list:
    _ensure_dir()
    path = _collection_path(name)
    if not path.exists():
        return []
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def _save(name: str, data: list):
    _ensure_dir()
    with _collection_path(name).open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, default=str)


async def _aload(name: str) -> list:
    """Read a collection in a worker thread so big JSON files never stall the event loop."""
    return await asyncio.to_thread(_load, name)


async def _asave(name: str, data: list):
    await asyncio.to_thread(_save, name, data)


def _id_str(val) -> str:
    return str(val)


class LocalFindCursor:
    def __init__(self, collection: str, query: dict):
        self.collection = collection
        self.query = query
        self._sort_field = None
        self._sort_dir = -1
        self._skip = 0
        self._limit = 0

    def sort(self, field, direction=-1):
        if isinstance(field, list):
            self._sort_field = field[0][0]
            self._sort_dir = field[0][1]
        else:
            self._sort_field = field
            self._sort_dir = direction
        return self

    def skip(self, n: int):
        self._skip = n
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    def _get_items(self, items: list):
        matched = [i for i in items if LocalCollection._match_static(i, self.query)]
        if self._sort_field:
            matched = sorted(matched, key=lambda x: x.get(self._sort_field, ""), reverse=(self._sort_dir == -1))
        if self._skip:
            matched = matched[self._skip:]
        if self._limit:
            matched = matched[:self._limit]
        return matched

    async def _fetch(self):
        async with _lock:  # never read a file another thread is half-way through writing
            items = await _aload(self.collection)
        return self._get_items(items)

    def __aiter__(self):
        self._iter = None
        return self

    async def __anext__(self):
        if self._iter is None:
            self._iter = iter(await self._fetch())
        try:
            return next(self._iter)
        except StopIteration:
            raise StopAsyncIteration

    async def to_list(self, length: int = None):
        items = await self._fetch()
        return items[:length] if length else items


class LocalCollection:
    def __init__(self, name: str):
        self.name = name

    @staticmethod
    def _match_static(item: dict, query: dict) -> bool:
        for key, val in query.items():
            if key == "_id":
                if _id_str(item.get("_id")) != _id_str(val):
                    return False
            elif item.get(key) != val:
                return False
        return True

    def _match(self, item: dict, query: dict) -> bool:
        return self._match_static(item, query)

    async def find_one(self, query: dict, projection=None):
        async with _lock:
            items = await _aload(self.name)
        for item in items:
            if self._match(item, query):
                return item
        return None

    def find(self, query: dict = None, projection=None):
        return LocalFindCursor(self.name, query or {})

    async def insert_one(self, doc: dict):
        async with _lock:
            items = await _aload(self.name)
            if "_id" not in doc:
                doc["_id"] = str(uuid.uuid4())
            else:
                doc["_id"] = str(doc["_id"])
            items.append(doc)
            await _asave(self.name, items)
        return type("InsertResult", (), {"inserted_id": doc["_id"]})()

    async def update_one(self, query: dict, update: dict):
        async with _lock:
            items = await _aload(self.name)
            modified = 0
            for i, item in enumerate(items):
                if self._match(item, query):
                    if "$set" in update:
                        item.update(update["$set"])
                    if "$inc" in update:
                        for k, v in update["$inc"].items():
                            item[k] = item.get(k, 0) + v
                    if "$push" in update:
                        for k, v in update["$push"].items():
                            item.setdefault(k, [])
                            item[k].append(v)
                    items[i] = item
                    modified = 1
                    break
            await _asave(self.name, items)
        return type("UpdateResult", (), {"modified_count": modified})()

    async def update_many(self, query: dict, update: dict):
        async with _lock:
            items = await _aload(self.name)
            modified = 0
            for i, item in enumerate(items):
                if self._match(item, query):
                    if "$set" in update:
                        item.update(update["$set"])
                    items[i] = item
                    modified += 1
            await _asave(self.name, items)
        return type("UpdateResult", (), {"modified_count": modified})()

    async def delete_one(self, query: dict):
        async with _lock:
            items = await _aload(self.name)
            new_items = []
            deleted = 0
            for item in items:
                if self._match(item, query) and deleted == 0:
                    deleted = 1
                    continue
                new_items.append(item)
            await _asave(self.name, new_items)
        return type("DeleteResult", (), {"deleted_count": deleted})()

    async def upsert_one(self, doc: dict):
        async with _lock:
            items = await _aload(self.name)
            for i, item in enumerate(items):
                if _id_str(item.get("_id")) == _id_str(doc.get("_id")):
                    items[i] = {**item, **doc}
                    await _asave(self.name, items)
                    return items[i]
            items.append(doc)
            await _asave(self.name, items)
        return doc

    async def count_documents(self, query: dict = None):
        async with _lock:
            items = await _aload(self.name)
        query = query or {}
        return sum(1 for i in items if self._match(i, query))

    async def create_index(self, field: str, **kwargs):
        pass


class LocalDatabase:
    def __getitem__(self, name: str):
        return LocalCollection(name)

    def __getattr__(self, name: str):
        return LocalCollection(name)


local_db = LocalDatabase()
