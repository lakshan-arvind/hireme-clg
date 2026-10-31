import asyncio
import json
import logging
import re
from typing import Any, Optional

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

_PLACEHOLDER_KEYS = {"", "sk-proj-your-openai-api-key-here", "your-key", "changeme"}


def is_llm_configured() -> bool:
    key = (settings.OPENAI_API_KEY or "").strip()
    return bool(key) and key not in _PLACEHOLDER_KEYS and not key.startswith("sk-proj-your")


def _chat_url() -> str:
    base = (settings.OPENAI_BASE_URL or "https://api.openai.com/v1").rstrip("/")
    return f"{base}/chat/completions"


def _fallback_model_names() -> list:
    names = [settings.MODEL_NAME]
    extra = [m.strip() for m in (settings.FALLBACK_MODELS or "").split(",") if m.strip()]
    for m in extra:
        if m not in names:
            names.append(m)
    return names


async def _openai_compatible_chat(
    model: str,
    messages: list,
    temperature: float,
    max_tokens: int,
) -> Optional[str]:
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            _chat_url(),
            headers={
                "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": model,
                "messages": messages,
                "temperature": temperature,
                "max_tokens": max_tokens,
            },
        )
        if resp.status_code == 200:
            data = resp.json()
            return data["choices"][0]["message"]["content"].strip()
        logger.warning("Model %s failed (%s): %s", model, resp.status_code, resp.text[:200])
    return None


async def call_llm(
    prompt: str,
    system: str = "You are HireMe AI, an expert career coach and technical recruiter.",
    temperature: float = 0.4,
    max_tokens: int = 1200,
) -> Optional[str]:
    if not is_llm_configured():
        return None

    messages = [{"role": "system", "content": system}, {"role": "user", "content": prompt}]
    try:
        for model in _fallback_model_names():
            text = await _openai_compatible_chat(model, messages, temperature, max_tokens)
            if text:
                return text
    except Exception as exc:
        logger.warning("OpenAI-compatible LLM error: %s", exc)

    claude = await _call_claude(prompt, system=system, temperature=temperature, max_tokens=max_tokens)
    if claude:
        return claude

    if settings.GEMINI_API_KEY and "your-google" not in settings.GEMINI_API_KEY:
        return await _call_gemini(prompt)

    return None


async def _call_claude(
    prompt: str,
    system: str = "",
    temperature: float = 0.4,
    max_tokens: int = 1200,
) -> Optional[str]:
    key = (settings.ANTHROPIC_API_KEY or "").strip()
    if not key or key in _PLACEHOLDER_KEYS:
        return None
    messages = [{"role": "user", "content": prompt}]
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": key,
                    "anthropic-version": "2023-06-01",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.CLAUDE_MODEL,
                    "max_tokens": max_tokens,
                    "temperature": temperature,
                    "system": system or "You are HireMe AI, an expert career coach and technical recruiter.",
                    "messages": messages,
                },
            )
            if resp.status_code == 200:
                data = resp.json()
                parts = data.get("content") or []
                if parts and parts[0].get("text"):
                    return parts[0]["text"].strip()
            logger.warning("Claude fallback failed (%s): %s", resp.status_code, resp.text[:300])
    except Exception as exc:
        logger.warning("Claude fallback error: %s", exc)
    return None


async def _call_gemini(prompt: str) -> Optional[str]:
    try:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{settings.DEFAULT_AI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
        )
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(url, json={"contents": [{"parts": [{"text": prompt}]}]})
            if resp.status_code == 200:
                data = resp.json()
                return data["candidates"][0]["content"]["parts"][0]["text"].strip()
    except Exception as exc:
        logger.warning("Gemini fallback error: %s", exc)
    return None


def _extract_json(text: str) -> Optional[dict]:
    if not text:
        return None
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    match = re.search(r"\{[\s\S]*\}", text)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            return None
    return None


async def call_llm_json(
    prompt: str,
    system: str = "Respond with valid JSON only. No markdown fences.",
    temperature: float = 0.3,
) -> Optional[dict]:
    raw = await call_llm(prompt, system=system, temperature=temperature, max_tokens=1500)
    return _extract_json(raw) if raw else None


async def get_ai_status() -> dict:
    from app.services.embedding_service import embedding_provider_status

    # First use loads (or downloads) the embedding model; keep that off the event loop.
    emb = await asyncio.to_thread(embedding_provider_status)
    status = {
        "configured": is_llm_configured(),
        "provider": (
            "aicredits" if "aicredits.in" in (settings.OPENAI_BASE_URL or "")
            else "experiential" if "experientiallabs" in (settings.OPENAI_BASE_URL or "")
            else "openai"
        ),
        "base_url": settings.OPENAI_BASE_URL,
        "model": settings.MODEL_NAME,
        "claude_fallback": bool((settings.ANTHROPIC_API_KEY or "").strip()),
        "embeddings": emb,
        "healthy": False,
        "message": "",
    }
    if not status["configured"]:
        status["message"] = "No API key configured. Add OPENAI_API_KEY to backend/.env"
        return status

    probe = await call_llm("Reply with exactly: OK", max_tokens=10)
    if probe and "OK" in probe.upper():
        status["healthy"] = True
        status["message"] = "AI engine is connected and responding"
    else:
        status["message"] = (
            "API key is set but inference is unavailable. "
            "If using Experiential Labs, add a card at platform.experientiallabs.ai/credits "
            "or connect your own provider key. Rule-based AI fallbacks remain active."
        )
    return status
