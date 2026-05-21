"""
Anomaly Detection Route

POST /detect-anomaly  –  Detect whether a network flow is anomalous
                          using an IsolationForest model.
"""

import logging

from fastapi import APIRouter, HTTPException, status

from app.models.schemas import AnomalyRequest, AnomalyResponse
from app.services.anomaly_service import anomaly_service

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/detect-anomaly",
    response_model=AnomalyResponse,
    status_code=status.HTTP_200_OK,
    summary="Network Flow Anomaly Detection",
    description="""
Detect whether a network flow is **anomalous** using an unsupervised
**IsolationForest** model.

### How scores work
| Score range | Meaning |
|---|---|
| Score > 0 | Normal traffic |
| Score < 0 | Anomalous traffic |
| Score ≈ -1 | Highly anomalous |

The decision boundary is at **0**.  More negative scores indicate
flows that are more isolated (anomalous) in feature space.

> **Note:** Run `scripts/train_anomaly_model.py` to generate
> `trained_models/model_isolation_forest.pkl` before using this endpoint.
""",
    responses={
        200: {"description": "Anomaly detection result."},
        503: {"description": "Anomaly model not loaded."},
        500: {"description": "Internal detection error."},
    },
    tags=["Anomaly Detection"],
)
async def detect_anomaly(request: AnomalyRequest) -> AnomalyResponse:
    """
    Normalise the incoming network-flow features and run IsolationForest
    to determine whether the flow is anomalous.
    """
    if not anomaly_service._loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "IsolationForest model is not loaded. "
                "Run scripts/train_anomaly_model.py and restart the server."
            ),
        )

    try:
        is_anomaly, score, predicted_class = anomaly_service.detect(request.features)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)
        ) from exc
    except Exception as exc:
        logger.error("Anomaly detection failed: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Anomaly detection failed due to an internal error.",
        ) from exc

    return AnomalyResponse(
        is_anomaly=is_anomaly,
        anomaly_score=score,
        predicted_class=predicted_class,
    )
