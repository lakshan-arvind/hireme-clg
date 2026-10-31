"""BGE embeddings with lightweight fallback when the model is not installed."""
import hashlib
import logging
import math
import re
import threading
from typing import List, Optional

from app.config import settings

logger = logging.getLogger(__name__)

_bge_model = None
_bge_lock = threading.Lock()  # embeddings now run in worker threads; load the model once
_DIM = 384


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9+#./]+", (text or "").lower())


def _hash_embed(text: str, dim: int = _DIM) -> List[float]:
    """Deterministic bag-of-hashes embedding (fallback when BGE unavailable)."""
    vec = [0.0] * dim
    tokens = _tokenize(text)
    if not tokens:
        return vec
    for tok in tokens:
        h = int(hashlib.sha256(tok.encode()).hexdigest(), 16)
        idx = h % dim
        vec[idx] += 1.0
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]


def _load_bge():
    global _bge_model
    if _bge_model is not None:
        return _bge_model
    with _bge_lock:
        if _bge_model is not None:
            return _bge_model
        return _load_bge_locked()


def _load_bge_locked():
    global _bge_model
    try:
        from fastembed import TextEmbedding

        _bge_model = TextEmbedding(model_name=settings.BGE_MODEL_NAME)
        logger.info("Loaded BGE embeddings: %s", settings.BGE_MODEL_NAME)
    except Exception as exc:
        logger.info("BGE model not loaded (%s); using hash embedding fallback", exc)
        _bge_model = False
    return _bge_model


def embed_text(text: str) -> List[float]:
    return embed_texts([text])[0]


def embed_texts(texts: List[str]) -> List[List[float]]:
    model = _load_bge()
    if model and model is not False:
        try:
            return [list(v) for v in model.embed(texts)]
        except Exception as exc:
            logger.warning("BGE embed failed: %s", exc)
    return [_hash_embed(t) for t in texts]


def cosine_similarity(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return max(0.0, min(1.0, dot / (na * nb)))


def embedding_match_score(candidate_text: str, job_text: str) -> float:
    return cosine_similarity(embed_text(candidate_text), embed_text(job_text))


def embedding_provider_status() -> dict:
    model = _load_bge()
    return {
        "provider": "bge" if model and model is not False else "hash_fallback",
        "model": settings.BGE_MODEL_NAME,
    }
