"""
Model Service

Loads all trained classifiers and the LabelEncoder once at startup.
Exposes predict_intrusion() which supports six classifiers including the
stacking ensemble that requires base-learner predictions as meta-features.
"""

from __future__ import annotations

import logging
from typing import Dict, List, Optional, Tuple

import joblib
import numpy as np

from app.core.config import settings
from app.services.preprocessing_service import preprocessing_service
from app.services.anomaly_service import anomaly_service

logger = logging.getLogger(__name__)

# Maps public API model name → file path property on settings
_MODEL_REGISTRY: Dict[str, str] = {
    "rf":  "RF_MODEL_PATH",
    "dt":  "DT_MODEL_PATH",
    "et":  "ET_MODEL_PATH",
    "xg":  "XG_MODEL_PATH",
    "stk": "STK_MODEL_PATH",
    "knn": "KNN_MODEL_PATH",
}


class ModelService:
    """
    Singleton service that holds loaded sklearn estimators in memory.
    Models are loaded once during application startup via load_models().
    """

    def __init__(self) -> None:
        self.models: Dict[str, object] = {}
        self.label_encoder: Optional[object] = None
        self._loaded: bool = False

    # ── Lifecycle ─────────────────────────────────────────────────────────────

    def load_models(self) -> None:
        """
        Load all available .pkl model files and the LabelEncoder.
        Missing models are skipped with a warning (not a hard failure),
        so the service can start even if only a subset of models is present.
        """
        for name, path_attr in _MODEL_REGISTRY.items():
            path = getattr(settings, path_attr)
            if path.exists():
                self.models[name] = joblib.load(path)
                logger.info("Loaded model: %-4s  (%s)", name, path.name)
            else:
                logger.warning("Model not found, skipping: %s", path)

        # Label encoder
        if settings.ENCODER_PATH.exists():
            self.label_encoder = joblib.load(settings.ENCODER_PATH)
            logger.info("Loaded LabelEncoder from %s", settings.ENCODER_PATH.name)
        else:
            logger.warning("LabelEncoder not found at %s", settings.ENCODER_PATH)

        # Preprocessing (feature list + norm params)
        preprocessing_service.load()

        # Wire RF model into anomaly service (RF is best: 99.68% accuracy)
        if "rf" in self.models and self.label_encoder is not None:
            anomaly_service.load(self.models["rf"], self.label_encoder)
        else:
            logger.warning("RF model or LabelEncoder missing — anomaly detection unavailable")

        self._loaded = True
        logger.info(
            "ModelService ready | %d/%d models loaded",
            len(self.models),
            len(_MODEL_REGISTRY),
        )

    # ── Public API ────────────────────────────────────────────────────────────

    def predict_intrusion(
        self, features: List[float], model_name: str = "rf"
    ) -> Tuple[str, float]:
        """
        Normalise features, run the requested classifier, decode the label.

        Parameters
        ----------
        features   : raw feature values (length must match feature_list.json)
        model_name : one of rf | dt | et | xg | stk | knn

        Returns
        -------
        (label, confidence)  where label is the human-readable class name
        and confidence is max class probability.

        Raises
        ------
        ValueError  – unknown model_name or model not available on disk
        RuntimeError – service not loaded
        """
        self._ensure_loaded()

        X: np.ndarray = preprocessing_service.normalize(features)

        if model_name == "stk":
            return self._predict_stacking(X)

        model = self._get_model(model_name)
        return self._run_model(model, X, model_name)

    # ── Private helpers ───────────────────────────────────────────────────────

    def _predict_stacking(self, X: np.ndarray) -> Tuple[str, float]:
        """
        Build meta-features from the four base learners, then run the
        stacking meta-classifier.  Requires dt, et, rf, xg to be loaded.
        """
        required = ["dt", "et", "rf", "xg", "stk"]
        for name in required:
            if name not in self.models:
                raise ValueError(
                    f"Stacking requires model '{name}' which is not loaded."
                )

        meta_X = np.column_stack([
            self.models["dt"].predict(X),
            self.models["et"].predict(X),
            self.models["rf"].predict(X),
            self.models["xg"].predict(X),
        ])

        return self._run_model(self.models["stk"], meta_X, "stk")

    def _run_model(
        self, model: object, X: np.ndarray, name: str
    ) -> Tuple[str, float]:
        """Run predict + predict_proba, decode label, return (label, confidence)."""
        pred  = model.predict(X)[0]       # type: ignore[attr-defined]
        proba = model.predict_proba(X)[0] # type: ignore[attr-defined]
        confidence = float(np.max(proba))

        # Cast to plain Python int — LabelEncoder.inverse_transform
        # rejects numpy.int64 in newer sklearn versions.
        pred_int = int(pred)

        if self.label_encoder is not None:
            try:
                label = str(self.label_encoder.inverse_transform([pred_int])[0])  # type: ignore[attr-defined]
            except Exception as exc:
                logger.error("inverse_transform failed for pred=%s: %s", pred_int, exc)
                # Fall back to readable name using classes_ if available
                classes = getattr(self.label_encoder, "classes_", None)
                label = str(classes[pred_int]) if classes is not None else str(pred_int)
        else:
            logger.warning("LabelEncoder is None — returning raw integer label")
            label = str(pred_int)

        logger.info(
            "Prediction | model=%-4s  raw=%d  class=%-12s  confidence=%.4f",
            name, pred_int, label, confidence,
        )
        return label, round(confidence, 4)

    def _get_model(self, name: str) -> object:
        if name not in _MODEL_REGISTRY:
            raise ValueError(
                f"Unknown model '{name}'. Available: {list(_MODEL_REGISTRY)}"
            )
        if name not in self.models:
            raise ValueError(
                f"Model '{name}' is registered but was not found on disk."
            )
        return self.models[name]

    def _ensure_loaded(self) -> None:
        if not self._loaded:
            raise RuntimeError("ModelService not loaded. Call load_models() first.")


# Singleton – loaded once at app startup
model_service = ModelService()
