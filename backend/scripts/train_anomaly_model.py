"""
Train & Save IsolationForest Anomaly Model

Run this script ONCE after the main notebook has been executed and all
.pkl / .json artefacts have been saved to trained_models/.

Usage (from the backend/ directory):
    python scripts/train_anomaly_model.py

What it does:
  1. Reads combine.csv (the full CICIDS2017 dataset).
  2. Applies the same label remapping as the notebook.
  3. Loads feature_list.json and norm_params.json.
  4. Normalises the selected 35 features.
  5. Trains an IsolationForest on BENIGN traffic only
     (unsupervised: the model learns what "normal" looks like).
  6. Saves model_isolation_forest.pkl to trained_models/.
"""

from __future__ import annotations

import json
import logging
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

# ── Paths ──────────────────────────────────────────────────────────────────────
ROOT          = Path(__file__).resolve().parent.parent          # backend/
DATA_PATH     = ROOT.parent / "combine.csv"                     # CICIDS2017/combine.csv
MODELS_DIR    = ROOT / "trained_models"
FEATURE_LIST  = MODELS_DIR / "feature_list.json"
NORM_PARAMS   = MODELS_DIR / "norm_params.json"
OUTPUT_PATH   = MODELS_DIR / "model_isolation_forest.pkl"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)


# ── Helpers ────────────────────────────────────────────────────────────────────

def remap_labels(df: pd.DataFrame) -> pd.DataFrame:
    """Apply the same label consolidation used in the training notebook."""
    replacements = {
        "DoS Hulk":               "DoS",
        "DDoS":                   "DoS",
        "DoS GoldenEye":          "DoS",
        "DoS slowloris":          "DoS",
        "DoS Slowhttptest":       "DoS",
        "Heartbleed":             "DoS",
        "Web Attack_Brute Force": "WebAttack",
        "Web Attack_XSS":         "WebAttack",
        "Web Attack_Sql Injection": "WebAttack",
        "FTP-Patator":            "BruteForce",
        "SSH-Patator":            "BruteForce",
    }
    df["Label"] = df["Label"].replace(replacements)
    return df


def normalize(df: pd.DataFrame, norm_params: dict, features: list) -> np.ndarray:
    """Apply per-column min-max normalisation using training statistics."""
    arr = df[features].values.astype(np.float64)
    for i, feat in enumerate(features):
        p = norm_params.get(feat, {})
        mn, mx = p.get("min", 0.0), p.get("max", 1.0)
        arr[:, i] = 0.0 if mx == mn else (arr[:, i] - mn) / (mx - mn)
        arr[:, i] = np.clip(arr[:, i], 0.0, 1.0)
    return arr


# ── Main ───────────────────────────────────────────────────────────────────────

def main() -> None:
    # ── Validate prerequisite files ───────────────────────────────────────────
    for p in [DATA_PATH, FEATURE_LIST, NORM_PARAMS]:
        if not p.exists():
            logger.error("Required file not found: %s", p)
            sys.exit(1)

    # ── Load artefacts ────────────────────────────────────────────────────────
    with open(FEATURE_LIST) as f:
        feature_list: list = json.load(f)
    with open(NORM_PARAMS) as f:
        norm_params: dict = json.load(f)

    logger.info("Feature list: %d features", len(feature_list))

    # ── Load & preprocess data ────────────────────────────────────────────────
    logger.info("Loading dataset from %s …", DATA_PATH)
    df = pd.read_csv(DATA_PATH, skipinitialspace=True, low_memory=False)
    df.drop([len(df) - 1], inplace=True)           # drop trailing metadata row
    df = remap_labels(df)
    logger.info("Dataset loaded: %d rows", len(df))

    # Keep only BENIGN traffic for training (learn normal behaviour)
    benign = df[df["Label"] == "BENIGN"].copy()
    logger.info("BENIGN samples: %d (%.1f%%)", len(benign), 100 * len(benign) / len(df))

    # ── Normalise ─────────────────────────────────────────────────────────────
    # Use a stratified 100k sample to keep memory manageable
    sample_size = min(100_000, len(benign))
    benign_sample = benign.sample(n=sample_size, random_state=42)
    X = normalize(benign_sample, norm_params, feature_list)
    logger.info("Normalised training array: %s", X.shape)

    # ── Train IsolationForest ─────────────────────────────────────────────────
    logger.info("Training IsolationForest …")
    iso = IsolationForest(
        n_estimators=200,
        contamination=0.05,     # ~5% of production traffic expected to be anomalous
        max_samples="auto",
        random_state=42,
        n_jobs=-1,
    )
    iso.fit(X)
    logger.info("Training complete.")

    # ── Quick sanity check ────────────────────────────────────────────────────
    preds = iso.predict(X[:1000])
    anomaly_rate = (preds == -1).mean()
    logger.info("Sanity check anomaly rate on BENIGN sample: %.2f%%", anomaly_rate * 100)

    # ── Save ──────────────────────────────────────────────────────────────────
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(iso, OUTPUT_PATH)
    logger.info("Saved → %s", OUTPUT_PATH)


if __name__ == "__main__":
    main()
