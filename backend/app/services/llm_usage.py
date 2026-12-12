"""LLM token meter: counts calls and tokens per request scope, by purpose.

Records only numbers and labels - never prompt text, answers or resume content (NFR-12).

    with llm_usage.scope() as usage:
        await some_service_that_calls_the_llm()
    usage.summary()  # {"calls": 2, "prompt_tokens": ..., "by_purpose": {...}}

contextvars carry the scope into awaited coroutines and asyncio.to_thread workers.
"""
from __future__ import annotations

import contextlib
import contextvars
import logging
from dataclasses import dataclass, field
from typing import Any, Iterator, Optional

logger = logging.getLogger("hireme.llm_usage")

_scope: contextvars.ContextVar[Optional["UsageScope"]] = contextvars.ContextVar("llm_usage_scope", default=None)

COUNTERS = ("calls", "failed_calls", "prompt_tokens", "completion_tokens", "cached_tokens")


def _empty() -> dict[str, int]:
    return {k: 0 for k in COUNTERS}


@dataclass
class UsageScope:
    totals: dict[str, int] = field(default_factory=_empty)
    by_purpose: dict[str, dict[str, int]] = field(default_factory=dict)

    def add(self, purpose: str, ok: bool, prompt: int, completion: int, cached: int) -> None:
        for bucket in (self.totals, self.by_purpose.setdefault(purpose, _empty())):
            bucket["calls"] += 1
            bucket["failed_calls"] += 0 if ok else 1
            bucket["prompt_tokens"] += prompt
            bucket["completion_tokens"] += completion
            bucket["cached_tokens"] += cached

    def summary(self) -> dict[str, Any]:
        return {**self.totals, "total_tokens": self.totals["prompt_tokens"] + self.totals["completion_tokens"],
                "by_purpose": {k: dict(v) for k, v in self.by_purpose.items()}}


@contextlib.contextmanager
def scope() -> Iterator[UsageScope]:
    usage = UsageScope()
    token = _scope.set(usage)
    try:
        yield usage
    finally:
        _scope.reset(token)


def record(purpose: str, *, provider: str, model: str, ok: bool,
           prompt_tokens: int = 0, completion_tokens: int = 0, cached_tokens: int = 0) -> None:
    logger.info("llm_call purpose=%s provider=%s model=%s ok=%s prompt=%d completion=%d cached=%d",
                purpose, provider, model, ok, prompt_tokens, completion_tokens, cached_tokens)
    current = _scope.get()
    if current is not None:
        current.add(purpose, ok, prompt_tokens, completion_tokens, cached_tokens)


def current_summary() -> dict[str, Any]:
    """Summary of the active scope (this request so far), or zeros outside a scope."""
    current = _scope.get()
    return current.summary() if current else UsageScope().summary()


# M0 baseline: one full Skill Analyser session before the agents (measured 2026-12-12, gpt-4o-mini).
BASELINE = {"calls": 12, "total_tokens": 4025}
AGENTS_WITHOUT_AI = ["Resume Agent", "Focus skills", "Question bank", "Coding problems", "Proctoring Agent", "Identity check"]


def usage_report(stored: Optional[dict], quiz_stats: Optional[dict] = None) -> dict[str, Any]:
    """The AI usage line for a report: this session's calls and tokens, including the current request."""
    total = merge(stored, current_summary())
    quiz = quiz_stats or {}
    return {
        "calls": total["calls"],
        "total_tokens": total["total_tokens"],
        "prompt_tokens": total["prompt_tokens"],
        "completion_tokens": total["completion_tokens"],
        "by_purpose": {k: {"calls": v["calls"], "tokens": v["prompt_tokens"] + v["completion_tokens"]}
                       for k, v in total["by_purpose"].items()},
        "questions_from_bank": int(quiz.get("from_bank", 0)),
        "questions_generated": int(quiz.get("generated", 0)),
        "agents_without_ai": AGENTS_WITHOUT_AI,
        "baseline": BASELINE,
    }


def merge(existing: Optional[dict], new: dict) -> dict:
    """Add a scope summary onto a stored running total (e.g. a session's llm_usage)."""
    out = {k: int((existing or {}).get(k, 0)) + int(new.get(k, 0)) for k in COUNTERS}
    out["total_tokens"] = out["prompt_tokens"] + out["completion_tokens"]
    purposes: dict[str, dict[str, int]] = {k: dict(v) for k, v in ((existing or {}).get("by_purpose") or {}).items()}
    for name, counts in (new.get("by_purpose") or {}).items():
        slot = purposes.setdefault(name, _empty())
        for k in COUNTERS:
            slot[k] = slot.get(k, 0) + int(counts.get(k, 0))
    out["by_purpose"] = purposes
    return out
