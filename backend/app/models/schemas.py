"""
Pydantic request / response schemas.

All input validation (empty arrays, wrong length, bad types) lives here
so route handlers stay clean.
"""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field, field_validator, model_validator


# ── Constants ─────────────────────────────────────────────────────────────────
# Matches the number of features in feature_list.json (set after feature selection)
EXPECTED_FEATURE_COUNT: int = 35

AVAILABLE_MODELS = Literal["rf", "dt", "et", "xg", "stk", "knn"]


# ══════════════════════════════════════════════════════════════════════════════
#  Request Schemas
# ══════════════════════════════════════════════════════════════════════════════


class PredictionRequest(BaseModel):
    """
    Input payload for POST /predict.

    - **features**: List of exactly 35 normalised float values representing
      the network-flow features selected during training.
    - **model**: Which classifier to use (default: Random Forest).
    """

    features: List[float] = Field(
        ...,
        description="Exactly 35 network-flow feature values (post feature-selection order).",
        examples=[[0.0] * 35],
    )
    model: AVAILABLE_MODELS = Field(
        default="rf",
        description="Classifier to use: rf | dt | et | xg | stk | knn",
    )

    @field_validator("features")
    @classmethod
    def validate_features(cls, v: List[float]) -> List[float]:
        if len(v) == 0:
            raise ValueError("features array must not be empty.")
        if len(v) != EXPECTED_FEATURE_COUNT:
            raise ValueError(
                f"Expected {EXPECTED_FEATURE_COUNT} features, received {len(v)}."
            )
        return v

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "features": [round(i * 0.01, 2) for i in range(35)],
                    "model": "rf",
                }
            ]
        }
    }


class AnomalyRequest(BaseModel):
    """
    Input payload for POST /detect-anomaly.

    - **features**: List of exactly 35 network-flow feature values.
    """

    features: List[float] = Field(
        ...,
        description="Exactly 35 network-flow feature values.",
        examples=[[0.0] * 35],
    )

    @field_validator("features")
    @classmethod
    def validate_features(cls, v: List[float]) -> List[float]:
        if len(v) == 0:
            raise ValueError("features array must not be empty.")
        if len(v) != EXPECTED_FEATURE_COUNT:
            raise ValueError(
                f"Expected {EXPECTED_FEATURE_COUNT} features, received {len(v)}."
            )
        return v

    model_config = {
        "json_schema_extra": {
            "examples": [{"features": [round(i * 0.01, 2) for i in range(35)]}]
        }
    }


# ══════════════════════════════════════════════════════════════════════════════
#  Response Schemas
# ══════════════════════════════════════════════════════════════════════════════


class PredictionResponse(BaseModel):
    """Response payload for POST /predict."""

    prediction: str = Field(..., description="Predicted attack class or BENIGN.")
    confidence: float = Field(..., description="Model confidence (0.0 – 1.0).", ge=0.0, le=1.0)
    model_used: str = Field(..., description="Classifier that produced the prediction.")

    model_config = {
        "json_schema_extra": {
            "examples": [
                {"prediction": "DoS", "confidence": 0.97, "model_used": "rf"}
            ]
        }
    }


class AnomalyResponse(BaseModel):
    """Response payload for POST /detect-anomaly."""

    is_anomaly: bool = Field(..., description="True if the flow is detected as anomalous.")
    anomaly_score: float = Field(
        ...,
        description="1 - P(BENIGN). Range [0.0, 1.0]. Higher = more anomalous.",
    )
    predicted_class: str = Field(
        ...,
        description="Predicted traffic class (e.g. BENIGN, DoS, PortScan).",
    )

    model_config = {
        "json_schema_extra": {
            "examples": [{"is_anomaly": True, "anomaly_score": 0.97, "predicted_class": "DoS"}]
        }
    }


class HealthResponse(BaseModel):
    """Response payload for GET /health."""

    status: str = Field(default="healthy")
    models_loaded: bool = Field(..., description="Whether ML models are loaded and ready.")
    anomaly_model_loaded: bool = Field(..., description="Whether the IsolationForest model is loaded.")
    version: str = Field(..., description="API version string.")


class ErrorResponse(BaseModel):
    """Standard error envelope returned on 4xx / 5xx responses."""

    error: str = Field(..., description="Short error type.")
    detail: Optional[str] = Field(default=None, description="Detailed error message.")
    status_code: int = Field(..., description="HTTP status code.")
