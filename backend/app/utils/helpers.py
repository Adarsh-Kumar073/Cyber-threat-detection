"""
Shared utility functions used across the application.
"""

from __future__ import annotations

import functools
import logging
import time
from typing import Any, Callable

logger = logging.getLogger(__name__)


# ── Decorators ────────────────────────────────────────────────────────────────

def async_timer(func: Callable) -> Callable:
    """Log the wall-clock execution time of an async function."""

    @functools.wraps(func)
    async def wrapper(*args: Any, **kwargs: Any) -> Any:
        t0 = time.perf_counter()
        result = await func(*args, **kwargs)
        elapsed_ms = (time.perf_counter() - t0) * 1_000
        logger.debug("%s completed in %.2f ms", func.__qualname__, elapsed_ms)
        return result

    return wrapper


def sync_timer(func: Callable) -> Callable:
    """Log the wall-clock execution time of a sync function."""

    @functools.wraps(func)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        t0 = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed_ms = (time.perf_counter() - t0) * 1_000
        logger.debug("%s completed in %.2f ms", func.__qualname__, elapsed_ms)
        return result

    return wrapper


# ── Value helpers ─────────────────────────────────────────────────────────────

def clamp(value: float, lo: float = 0.0, hi: float = 1.0) -> float:
    """Clamp *value* to the closed interval [lo, hi]."""
    return max(lo, min(hi, value))


def safe_round(value: float, decimals: int = 4) -> float:
    """Round to *decimals* places, returning 0.0 on non-finite input."""
    try:
        return round(float(value), decimals)
    except (ValueError, TypeError):
        return 0.0


# ── Future placeholders ───────────────────────────────────────────────────────
# These stubs are intentional extension points.

def build_kafka_payload(prediction: str, confidence: float, source_ip: str = "") -> dict:
    """
    Build a Kafka-compatible event payload for threat streaming.

    TODO: Implement when Kafka integration is added.
    """
    return {
        "event": "threat_detected",
        "prediction": prediction,
        "confidence": confidence,
        "source_ip": source_ip,
    }


def build_rag_context(prediction: str, features: list) -> str:
    """
    Build a context string for RAG / LLM threat analysis.

    TODO: Implement when LLM integration is added.
    """
    return (
        f"Network flow classified as '{prediction}'. "
        f"Top features: {features[:5]}. "
        "Provide a concise threat analysis and recommended mitigations."
    )
