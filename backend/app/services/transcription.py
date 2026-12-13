"""Speech to text for spoken practice-interview answers (P2), with word timings. Runs on this server.

The browser records one answer, uploads it, and this module turns it into verbatim text with a start
and end time for every word. The caller deletes the audio file straight after; nothing here keeps it.

faster-whisper (MIT) runs Whisper on the CPU. Whisper normally tidies speech up and drops "um" and
"uh"; the initial prompt below is written in a disfluent style, which makes it keep them, so filler
words can be counted. The model loads once, on first use, and stays in memory.
"""
from __future__ import annotations

import logging
import threading
from typing import Any

from app.config import settings

logger = logging.getLogger(__name__)

_model = None
_lock = threading.Lock()

# Written with fillers on purpose: Whisper copies the style of its prompt.
VERBATIM_PROMPT = "Umm, so, uh, I I think, like, we we built it. Hmm, uh, you know, it was, um, fine."


class TranscriptionUnavailable(RuntimeError):
    """faster-whisper isn't installed or its model can't load; the studio carries on without speech metrics."""


def _load():
    global _model
    with _lock:
        if _model is None:
            try:
                from faster_whisper import WhisperModel
            except ImportError as exc:  # pragma: no cover - depends on the install
                raise TranscriptionUnavailable("faster-whisper is not installed") from exc
            try:
                _model = WhisperModel(settings.WHISPER_MODEL, device="cpu", compute_type=settings.WHISPER_COMPUTE_TYPE)
            except Exception as exc:  # noqa: BLE001 - model download or load failed
                raise TranscriptionUnavailable(f"Whisper model could not load: {exc}") from exc
    return _model


def decode(path: str):
    """The recording as 16 kHz mono float32 samples.

    Decoded here with PyAV rather than by faster-whisper, whose own decoder passes an argument newer
    PyAV releases no longer accept.
    """
    import av
    import numpy as np

    chunks = []
    with av.open(path, mode="r") as container:
        if not container.streams.audio:
            raise ValueError("no audio in the recording")
        resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
        for frame in container.decode(audio=0):
            for out in resampler.resample(frame):
                chunks.append(out.to_ndarray().reshape(-1))
        for out in resampler.resample(None):
            chunks.append(out.to_ndarray().reshape(-1))
    if not chunks:
        raise ValueError("empty recording")
    return np.concatenate(chunks).astype(np.float32) / 32768.0


def transcribe(path: str) -> dict[str, Any]:
    """Verbatim text and word timings: {"text", "words": [[word, start, end], ...], "duration"}."""
    model = _load()
    samples = decode(path)
    segments, info = model.transcribe(
        samples,
        language="en",
        beam_size=1,                       # greedy: several times faster on CPU, close in accuracy
        word_timestamps=True,
        vad_filter=False,                  # keep the silences: pauses are one of the measures
        condition_on_previous_text=False,
        initial_prompt=VERBATIM_PROMPT,
    )
    words = []
    for seg in segments:
        for w in seg.words or []:
            token = w.word.strip()
            if token:
                words.append([token, round(float(w.start), 2), round(float(w.end), 2)])
    text = " ".join(w[0] for w in words)
    return {"text": text, "words": words, "duration": round(float(getattr(info, "duration", 0) or 0), 2)}
