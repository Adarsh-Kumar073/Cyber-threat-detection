"""
Cyber Threat Detection API – Application Entry Point

Startup sequence:
  1. Logging is configured.
  2. ML models are loaded into memory (via lifespan).
  3. Middleware (CORS, request timing) is attached.
  4. Routes are registered.
  5. Global exception handler catches anything unhandled.
"""

from __future__ import annotations

import logging
import time
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.logging_config import setup_logging
from app.routes import anomaly, health, prediction
from app.services.model_service import model_service

# Configure logging before anything else
setup_logging()
logger = logging.getLogger(__name__)


# ── Lifespan (startup / shutdown) ─────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Load ML models on startup; release resources on shutdown."""
    logger.info("=" * 60)
    logger.info("  %s  v%s  starting up", settings.APP_NAME, settings.APP_VERSION)
    logger.info("=" * 60)
    logger.info("CORS allowed origins: %s", settings.ALLOWED_ORIGINS)

    try:
        # Loads all classifiers + wires RF into anomaly_service internally
        model_service.load_models()
    except Exception as exc:
        logger.error("Failed to load models: %s", exc, exc_info=True)

    logger.info("Startup complete. Serving requests.")
    yield

    logger.info("%s shutting down.", settings.APP_NAME)


# ── Application factory ───────────────────────────────────────────────────────

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=settings.APP_DESCRIPTION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)


# ── Middleware ────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=settings.ALLOWED_METHODS,
    allow_headers=settings.ALLOWED_HEADERS,
)


@app.middleware("http")
async def request_timing_middleware(request: Request, call_next):
    """Log each request with method, path, status code, and latency."""
    t0 = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - t0) * 1_000
    logger.info(
        "%-6s %-30s  →  %d  (%.1f ms)",
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


# ── Exception handlers ────────────────────────────────────────────────────────

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Return a clean 422 response for Pydantic validation errors."""
    errors = exc.errors()
    logger.warning("Validation error on %s: %s", request.url.path, errors)
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "Validation Error",
            "detail": errors,
            "status_code": 422,
        },
    )


@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request, exc: Exception
) -> JSONResponse:
    """Catch-all handler — prevents stack traces leaking to clients."""
    logger.error(
        "Unhandled exception on %s %s: %s",
        request.method,
        request.url.path,
        exc,
        exc_info=True,
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal Server Error",
            "detail": "An unexpected error occurred. Check server logs.",
            "status_code": 500,
        },
    )


# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(health.router)
app.include_router(prediction.router)
app.include_router(anomaly.router)


# ── Future router stubs ───────────────────────────────────────────────────────
# Uncomment and implement when the module is ready:
#
# from app.routes import auth, streaming, rag
# app.include_router(auth.router,       prefix="/auth",    tags=["Auth"])
# app.include_router(streaming.router,  prefix="/stream",  tags=["Kafka Streaming"])
# app.include_router(rag.router,        prefix="/rag",     tags=["RAG / LLM"])


# ── Dev entrypoint ────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower(),
    )
