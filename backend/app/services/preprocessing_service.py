"""
Preprocessing Service

Loads feature_list.json and norm_params.json saved from the training notebook.
Applies the same min-max normalisation to incoming API requests so predictions
are consistent with the training distribution.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import List

import numpy as np

from app.core.config import settings

logger = logging.getLogger(__name__)


class PreprocessingService:
    """Handles feature ordering and min-max normalisation for inference."""

    def __init__(self) -> None:
        self.feature_list: List[str] = []
        self.norm_params: dict = {}
        self.n_features: int = 0
        self._loaded: bool = False

    # ── Lifecycle ─────────────────────────────────────────────────────────────

    def load(self) -> None:
        """Load feature list and normalisation parameters from disk."""
        self._load_feature_list()
        self._load_norm_params()
        self._loaded = True
        logger.info(
            "PreprocessingService ready | features=%d", self.n_features
        )

    def _load_feature_list(self) -> None:
        path: Path = settings.FEATURE_LIST_PATH
        if not path.exists():
            raise FileNotFoundError(f"feature_list.json not found at {path}")
        with open(path, encoding="utf-8") as f:
            self.feature_list = json.load(f)
        self.n_features = len(self.feature_list)
        logger.debug("Loaded %d features from %s", self.n_features, path)

    def _load_norm_params(self) -> None:
        path: Path = settings.NORM_PARAMS_PATH
        if not path.exists():
            raise FileNotFoundError(f"norm_params.json not found at {path}")
        with open(path, encoding="utf-8") as f:
            self.norm_params = json.load(f)
        logger.debug("Loaded norm params for %d columns from %s", len(self.norm_params), path)

    # ── Public API ────────────────────────────────────────────────────────────

    def normalize(self, features: List[float]) -> np.ndarray:
        """
        Apply per-feature min-max normalisation using training-set statistics.

        Parameters
        ----------
        features : list of float
            Raw feature values in the order defined by feature_list.json.

        Returns
        -------
        np.ndarray
            Shape (1, n_features) float64 array ready for model inference.
        """
        if not self._loaded:
            raise RuntimeError("PreprocessingService not loaded. Call load() first.")

        arr = np.array(features, dtype=np.float64)

        for i, feat in enumerate(self.feature_list):
            params = self.norm_params.get(feat)
            if params is None:
                continue
            mn: float = params["min"]
            mx: float = params["max"]
            # Avoid division by zero for constant features
            arr[i] = 0.0 if mx == mn else (arr[i] - mn) / (mx - mn)
            # Clamp to [0, 1] to handle out-of-distribution values
            arr[i] = float(np.clip(arr[i], 0.0, 1.0))

        return arr.reshape(1, -1)


# Singleton – loaded once at app startup
preprocessing_service = PreprocessingService()
