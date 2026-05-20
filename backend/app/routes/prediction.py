"""
Intrusion Detection Route

POST /predict  –  Classify a network flow as BENIGN or a specific attack type.
"""

import logging

from fastapi import APIRouter, HTTPException, status

from app.models.schemas import PredictionRequest, PredictionResponse
from app.services.model_service import model_service

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/predict",
    response_model=PredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Network Intrusion Detection",
    description="""
Classify a network flow as **BENIGN** or one of the following attack types
using a model trained on the **CICIDS2017** dataset:

| Class | Description |
|---|---|
| BENIGN | Normal traffic |
| DoS | Denial-of-Service (Hulk, GoldenEye, Slowloris, Slowhttptest, Heartbleed) |
| BruteForce | FTP-Patator, SSH-Patator |
| PortScan | Port scanning activity |
| WebAttack | SQL Injection, XSS, Brute Force web attacks |
| Bot | Botnet traffic |
| Infiltration | Infiltration attack |

**Available models:** `rf` (default), `dt`, `et`, `xg`, `stk`, `knn`
""",
    responses={
        200: {"description": "Prediction returned successfully."},
        400: {"description": "Invalid model name or bad request."},
        503: {"description": "Models not yet loaded."},
        500: {"description": "Internal prediction error."},
    },
    tags=["Intrusion Detection"],
)
async def predict_intrusion(request: PredictionRequest) -> PredictionResponse:
    """
    Accept raw network-flow features, normalise them, run the classifier,
    and return the predicted class with confidence score.
    """
    if not model_service._loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Models are still loading. Please retry in a moment.",
        )

    if request.model not in model_service.models and request.model != "stk":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Model '{request.model}' was not found on disk. "
                f"Available: {list(model_service.models.keys())}"
            ),
        )

    try:
        label, confidence = model_service.predict_intrusion(
            request.features, request.model
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc
    except Exception as exc:
        logger.error("Prediction failed: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Prediction failed due to an internal error.",
        ) from exc

    return PredictionResponse(
        prediction=label,
        confidence=confidence,
        model_used=request.model,
    )
