"""Document-style repository over Supabase PostgreSQL tables.

The routers and services were written against a small document API
(``find_one`` / ``find().sort().limit()`` / ``insert_one`` / ``update_one`` with
``$set`` / ``$push`` / ``$inc`` ...). This module keeps that API so the business
logic stays unchanged, while persisting to relational tables:

* every table has a UUID primary key ``id`` (exposed to Python as ``_id``),
* fields used for ownership, filtering, sorting or foreign keys are real,
  indexed columns (``student_id``, ``company_id``, ``status``, ``created_at`` ...),
* the remaining, frequently-evolving fields (reports, transcripts, parsed
  resume data ...) live in a ``data jsonb`` column.

Only equality filters are supported - that is all the application uses.
"""
from __future__ import annotations

import copy
import uuid
from dataclasses import dataclass, field
from typing import Any, Iterable, Optional

from app.db.supabase_client import supabase


@dataclass(frozen=True)
class TableSpec:
    table: str
    columns: frozenset[str]
    uuid_columns: frozenset[str] = field(default_factory=frozenset)


def _spec(table: str, columns: Iterable[str], uuid_columns: Iterable[str] = ()) -> TableSpec:
    return TableSpec(table, frozenset(columns), frozenset(uuid_columns))


# Logical collection name used by the code -> physical table.
TABLES: dict[str, TableSpec] = {
    "users": _spec("profiles", ["role", "email", "name", "created_at", "updated_at"]),
    "jobs": _spec(
        "jobs",
        ["company_id", "title", "status", "opportunity_type", "created_at", "updated_at"],
        ["company_id"],
    ),
    "applications": _spec(
        "applications",
        [
            "student_id", "opportunity_id", "company_id", "stage", "submitted", "eligible",
            "assessment_completed", "applied_at", "created_at", "updated_at",
        ],
        ["student_id", "opportunity_id", "company_id"],
    ),
    "notifications": _spec("notifications", ["user_id", "unread", "category", "created_at"], ["user_id"]),
    "mock_interviews": _spec("mock_interviews", ["user_id", "status", "created_at", "updated_at"], ["user_id"]),
    "skill_analysis_sessions": _spec(
        "skill_analysis_sessions", ["student_id", "status", "created_at", "updated_at"], ["student_id"]
    ),
    "resumes": _spec(
        "resumes",
        ["user_id", "storage_path", "file_name", "content_type", "size_bytes", "parse_status", "uploaded_at"],
        ["user_id"],
    ),
}


class _NoMatch(Exception):
    """Raised while building filters when a value can never match (e.g. a non-UUID id)."""


def _is_uuid(value: Any) -> bool:
    try:
        uuid.UUID(str(value))
        return True
    except (ValueError, TypeError, AttributeError):
        return False


def _literal(value: Any) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    return str(value)


class _Result:
    def __init__(self, **kwargs):
        self.__dict__.update(kwargs)


class SupabaseCursor:
    def __init__(self, collection: "SupabaseCollection", query: dict):
        self._collection = collection
        self._query = query
        self._sort: Optional[tuple[str, int]] = None
        self._skip = 0
        self._limit = 0
        self._iter = None

    def sort(self, key, direction: int = -1):
        if isinstance(key, list):
            key, direction = key[0]
        self._sort = (key, direction)
        return self

    def skip(self, n: int):
        self._skip = max(0, int(n))
        return self

    def limit(self, n: int):
        self._limit = max(0, int(n))
        return self

    async def to_list(self, length: Optional[int] = None):
        limit = self._limit
        if length:
            limit = min(limit, length) if limit else length
        return await self._collection._select(self._query, self._sort, self._skip, limit)

    def __aiter__(self):
        self._iter = None
        return self

    async def __anext__(self):
        if self._iter is None:
            self._iter = iter(await self.to_list())
        try:
            return next(self._iter)
        except StopIteration:
            raise StopAsyncIteration


class SupabaseCollection:
    def __init__(self, spec: TableSpec):
        self.spec = spec

    # ------------------------------------------------------------ mapping
    def _column_for(self, key: str) -> str:
        if key == "_id":
            return "id"
        if key in self.spec.columns:
            return key
        return f"data->>{key}"

    def _is_uuid_key(self, key: str) -> bool:
        return key == "_id" or key in self.spec.uuid_columns

    def _filters(self, query: Optional[dict]) -> list[tuple[str, str]]:
        params: list[tuple[str, str]] = []
        for key, value in (query or {}).items():
            if key.startswith("$") or isinstance(value, dict):
                raise NotImplementedError(f"Unsupported query operator for {key!r}")
            column = self._column_for(key)
            if value is None:
                params.append((column, "is.null"))
                continue
            if self._is_uuid_key(key) and not _is_uuid(value):
                raise _NoMatch()
            params.append((column, f"eq.{_literal(value)}"))
        return params

    def _to_row(self, doc: dict) -> dict:
        row: dict[str, Any] = {}
        data: dict[str, Any] = {}
        for key, value in doc.items():
            if key == "_id":
                row["id"] = str(value)
            elif key in self.spec.columns:
                if key in self.spec.uuid_columns and not _is_uuid(value):
                    value = None  # empty / legacy ids become NULL foreign keys
                row[key] = value
            else:
                data[key] = value
        row["data"] = data
        return row

    def _to_doc(self, row: dict) -> dict:
        doc = dict(row.get("data") or {})
        for column in self.spec.columns:
            value = row.get(column)
            if value is not None:
                doc[column] = value
        doc["_id"] = str(row["id"])
        return doc

    # ------------------------------------------------------------- reads
    async def _select(self, query, sort=None, skip: int = 0, limit: int = 0) -> list[dict]:
        try:
            params = self._filters(query)
        except _NoMatch:
            return []
        params.append(("select", "*"))
        if sort:
            key, direction = sort
            params.append(("order", f"{self._column_for(key)}.{'desc' if direction == -1 else 'asc'}"))
        if skip:
            params.append(("offset", str(skip)))
        if limit:
            params.append(("limit", str(limit)))
        rows, _ = await supabase.select(self.spec.table, params)
        return [self._to_doc(r) for r in rows]

    async def find_one(self, query: Optional[dict] = None, projection=None) -> Optional[dict]:
        rows = await self._select(query or {}, limit=1)
        return rows[0] if rows else None

    def find(self, query: Optional[dict] = None, projection=None) -> SupabaseCursor:
        return SupabaseCursor(self, query or {})

    async def count_documents(self, query: Optional[dict] = None) -> int:
        try:
            params = self._filters(query)
        except _NoMatch:
            return 0
        params += [("select", "id"), ("limit", "1")]
        _, total = await supabase.select(self.spec.table, params, count=True)
        return total or 0

    # ------------------------------------------------------------ writes
    async def insert_one(self, doc: dict) -> _Result:
        payload = dict(doc)
        payload["_id"] = str(payload["_id"]) if payload.get("_id") else str(uuid.uuid4())
        rows = await supabase.insert(self.spec.table, [self._to_row(payload)])
        new_id = str(rows[0]["id"]) if rows else payload["_id"]
        doc["_id"] = new_id
        return _Result(inserted_id=new_id)

    async def upsert_one(self, doc: dict) -> dict:
        rows = await supabase.insert(self.spec.table, [self._to_row(doc)], upsert=True)
        return self._to_doc(rows[0]) if rows else doc

    def _column_only_set(self, update: dict) -> bool:
        if set(update) != {"$set"}:
            return False
        return all(k in self.spec.columns for k in update["$set"])

    @staticmethod
    def _apply(doc: dict, update: dict) -> dict:
        new = copy.deepcopy(doc)
        unknown = set(update) - {"$set", "$push", "$inc"}
        if unknown:
            raise NotImplementedError(f"Unsupported update operators: {sorted(unknown)}")
        new.update(update.get("$set", {}))
        for key, value in update.get("$inc", {}).items():
            new[key] = (new.get(key) or 0) + value
        for key, value in update.get("$push", {}).items():
            current = new.get(key)
            new[key] = (list(current) if isinstance(current, list) else []) + [value]
        return new

    async def _write_back(self, doc: dict) -> None:
        row = self._to_row(doc)
        row_id = row.pop("id")
        await supabase.update(self.spec.table, [("id", f"eq.{row_id}")], row)

    async def update_one(self, query: dict, update: dict) -> _Result:
        # Column-only $set on a primary key: a single atomic PATCH.
        if "_id" in query and self._column_only_set(update):
            try:
                params = self._filters(query)
            except _NoMatch:
                return _Result(modified_count=0, matched_count=0)
            values = {k: v for k, v in self._to_row(update["$set"]).items() if k != "data"}
            rows = await supabase.update(self.spec.table, params, values)
            return _Result(modified_count=min(len(rows), 1), matched_count=min(len(rows), 1))

        doc = await self.find_one(query)
        if not doc:
            return _Result(modified_count=0, matched_count=0)
        # Read-modify-write: jsonb fields ($push / $inc / nested data) are merged in Python.
        await self._write_back(self._apply(doc, update))
        return _Result(modified_count=1, matched_count=1)

    async def update_many(self, query: dict, update: dict) -> _Result:
        if self._column_only_set(update):
            try:
                params = self._filters(query)
            except _NoMatch:
                return _Result(modified_count=0)
            values = {k: v for k, v in self._to_row(update["$set"]).items() if k != "data"}
            rows = await supabase.update(self.spec.table, params, values)
            return _Result(modified_count=len(rows))
        docs = await self._select(query)
        for doc in docs:
            await self._write_back(self._apply(doc, update))
        return _Result(modified_count=len(docs))

    async def delete_one(self, query: dict) -> _Result:
        doc = await self.find_one(query)
        if not doc:
            return _Result(deleted_count=0)
        await supabase.delete(self.spec.table, [("id", f"eq.{doc['_id']}")])
        return _Result(deleted_count=1)

    async def create_index(self, *args, **kwargs) -> None:
        """Indexes are defined in supabase/migrations; kept for API compatibility."""
        return None


class SupabaseDatabase:
    def __init__(self) -> None:
        self._collections = {name: SupabaseCollection(spec) for name, spec in TABLES.items()}

    def __getitem__(self, name: str) -> SupabaseCollection:
        try:
            return self._collections[name]
        except KeyError:
            raise KeyError(f"No Supabase table is mapped for collection {name!r}") from None

    def __getattr__(self, name: str) -> SupabaseCollection:
        if name.startswith("_"):
            raise AttributeError(name)
        return self[name]


supabase_db = SupabaseDatabase()
