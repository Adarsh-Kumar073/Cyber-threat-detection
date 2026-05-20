"""
Anomaly Detection Service

Uses the trained Random Forest classifier (best model: 99.68% accuracy on
CICIDS2017) to detect anomalous network flows.

Logic:
  - Run RF prediction on the incoming flow.
  - If the predicted class is NOT "BENIGN" → flag as anomaly.
  - anomaly_score = 1 - P(BENIGN)  →  0.0 means certainly normal,
                                       1.0 means certainly anomalous.

This approach is superior to a separate IsolationForest here because:
  - RF is already trained on all attack classes with 99.68% accuracy.
  - It provides a calibrated probability score via predict_proba().
  - No separate training step required.
"""

from __future__ import annotations

import logging
from typing import List, Optional, Tuple

import numpy as np

from app.services.preprocessing_service import preprocessing_service

logger = logging.getLogger(__name__)


class AnomalyService:
    """
    Wraps the Random Forest classifier for anomaly detection.

    Anomaly score = 1 - P(BENIGN class).
    A score close to 1.0 means the flow is very likely an attack.
    A score close to 0.0 means the flow is very likely benign.
    """

    def __init__(self) -> None:
        self._rf_model: Optional[object] = None
        self._label_encoder: Optional[object] = None
        self._benign_class_index: Optional[int] = None
        self._loaded: bool = False

    # ── Lifecycle ─────────────────────────────────────────────────────────────

    def load(self, rf_model: object, label_encoder: object) -> None:
        """
        Receive the already-loaded RF model and LabelEncoder from ModelService.
        Called during application startup so models are only loaded once.

        Parameters
        ----------
        rf_model      : fitted RandomForestClassifier
        label_encoder : fitted LabelEncoder used during training
        """
        self._rf_model = rf_model
        self._label_encoder = label_encoder

        # Find the index of the "BENIGN" class in the encoder
        classes = list(label_encoder.classes_)           # type: ignore[attr-defined]
        if "BENIGN" in classes:
            self._benign_class_index = classes.index("BENIGN")
            logger.info(
                "AnomalyService ready | using Random Forest | "
                "BENIGN class index = %d",
                self._benign_class_index,
            )
        else:
            logger.warning(
                "BENIGN class not found in label encoder. "
                "Anomaly scoring will fall back to max non-BENIGN probability."
            )

        self._loaded = True

    # ── Public API ────────────────────────────────────────────────────────────

    def detect(self, features: List[float]) -> Tuple[bool, float]:
        """
        Determine whether a network flow is anomalous using Random Forest.

        Parameters
        ----------
        features : raw feature values in feature_list.json order

        Returns
        -------
        (is_anomaly, anomaly_score)
            is_anomaly    – True if RF predicts any non-BENIGN class
            anomaly_score – 1 - P(BENIGN), range [0.0, 1.0]
                            Higher = more anomalous

        Raises
        ------
        RuntimeError – service not loaded
        """
        if not self._loaded or self._rf_model is None:
            raise RuntimeError(
                "AnomalyService is not loaded. "
                "Ensure ModelService.load_models() has been called at startup."
            )

        X: np.ndarray = preprocessing_service.normalize(features)

        # Get class probabilities from Random Forest
        proba: np.ndarray = self._rf_model.predict_proba(X)[0]  # type: ignore[attr-defined]
        pred_index: int = int(np.argmax(proba))

        try:
            predicted_label = str(
                self._label_encoder.inverse_transform([pred_index])[0]  # type: ignore[attr-defined]
            )
        except Exception as exc:
            logger.error("inverse_transform failed for pred=%d: %s", pred_index, exc)
            classes = getattr(self._label_encoder, "classes_", None)
            predicted_label = str(classes[pred_index]) if classes is not None else str(pred_index)

        # Anomaly score = 1 - P(BENIGN)
        if self._benign_class_index is not None:
            benign_prob = float(proba[self._benign_class_index])
        else:
            benign_prob = float(proba[pred_index]) if predicted_label == "BENIGN" else 0.0

        anomaly_score = round(1.0 - benign_prob, 4)
        is_anomaly = predicted_label != "BENIGN"

        logger.info(
            "Anomaly detection | predicted=%-12s  is_anomaly=%-5s  score=%.4f",
            predicted_label, is_anomaly, anomaly_score,
        )
        return is_anomaly, anomaly_score


# Singleton – populated by ModelService during startup
anomaly_service = AnomalyService()
