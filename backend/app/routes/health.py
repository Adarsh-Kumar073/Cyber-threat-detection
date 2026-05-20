"""
Health Route

GET /health  –  Returns service liveness and model readiness.
"""

import logging

from fastapi import APIRouter

from app.models.schemas import HealthResponse
from app.services.anomaly_service import anomaly_service
from app.services.model_service import model_service
from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health Check",
    description=(
        "Returns the current health status of the API and indicates "
        "whether the ML models are loaded and ready to serve predictions."
    ),
    tags=["Health"],
)
async def health_check() -> HealthResponse:
    """Lightweight liveness + readiness probe."""
    logger.debug("Health check requested")
    return HealthResponse(
        status="healthy",
        models_loaded=model_service._loaded,
        anomaly_model_loaded=anomaly_service._loaded,
        version=settings.APP_VERSION,
    )
