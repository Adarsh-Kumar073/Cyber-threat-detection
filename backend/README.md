# Cyber Threat Detection API

A production-ready **FastAPI** backend for AI-powered network intrusion
and anomaly detection, trained on the **CICIDS2017** dataset.

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Prerequisites](#prerequisites)
3. [Setup](#setup)
4. [Trained Model Files](#trained-model-files)
5. [Running the Server](#running-the-server)
6. [API Reference](#api-reference)
7. [curl Examples](#curl-examples)
8. [Configuration](#configuration)
9. [Extending the Project](#extending-the-project)

---

## Project Structure

```
backend/
├── app/
│   ├── main.py                    # FastAPI app, middleware, lifespan
│   ├── routes/
│   │   ├── health.py              # GET  /health
│   │   ├── prediction.py          # POST /predict
│   │   └── anomaly.py             # POST /detect-anomaly
│   ├── services/
│   │   ├── model_service.py       # Load & run classifiers
│   │   ├── preprocessing_service.py  # Feature normalisation
│   │   └── anomaly_service.py     # IsolationForest wrapper
│   ├── models/
│   │   └── schemas.py             # Pydantic request / response models
│   ├── core/
│   │   ├── config.py              # Settings (reads .env)
│   │   └── logging_config.py      # Structured rotating-file logging
│   └── utils/
│       └── helpers.py             # Timers, clamp, future stubs
├── scripts/
│   └── train_anomaly_model.py     # Train & save IsolationForest
├── trained_models/                # .pkl and .json artefacts go here
├── logs/                          # Auto-created on first run
├── .env                           # Environment variables
├── requirements.txt
└── README.md
```

---

## Prerequisites

| Requirement | Version |
|---|---|
| Python | 3.10+ |
| pip | 23+ |

---

## Setup

### 1. Create and activate a virtual environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python -m venv venv
source venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Copy trained model artefacts

After running the CICIDS2017 Jupyter notebook, copy the saved files
into the `trained_models/` directory:

```
trained_models/
├── model_rf.pkl
├── model_dt.pkl
├── model_et.pkl
├── model_xg.pkl
├── model_stk.pkl
├── model_knn.pkl
├── label_encoder.pkl
├── feature_list.json
└── norm_params.json
```

### 4. Train the anomaly model

The IsolationForest is **not** trained in the notebook.
Run this once from the `backend/` directory:

```bash
python scripts/train_anomaly_model.py
```

This creates `trained_models/model_isolation_forest.pkl`.

---

## Running the Server

```bash
# From the backend/ directory
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Or use the built-in entrypoint:

```bash
python app/main.py
```

The API will be available at:

| URL | Description |
|---|---|
| http://localhost:8000/docs | Swagger UI |
| http://localhost:8000/redoc | ReDoc |
| http://localhost:8000/health | Health check |

---

## Trained Model Files

| File | Description |
|---|---|
| `model_rf.pkl` | Random Forest (best accuracy: 99.68%) |
| `model_dt.pkl` | Decision Tree (99.63%) |
| `model_et.pkl` | Extra Trees (99.47%) |
| `model_xg.pkl` | XGBoost (99.50%) |
| `model_stk.pkl` | Stacking ensemble (meta-learner over dt/et/rf/xg) |
| `model_knn.pkl` | K-Nearest Neighbours (94.87%) |
| `model_isolation_forest.pkl` | IsolationForest for anomaly detection |
| `label_encoder.pkl` | Decodes integer predictions to class names |
| `feature_list.json` | Ordered list of 35 selected features |
| `norm_params.json` | Per-feature min/max for normalisation |

---

## API Reference

### GET /health

Returns service health and model readiness.

**Response 200**
```json
{
  "status": "healthy",
  "models_loaded": true,
  "anomaly_model_loaded": true,
  "version": "1.0.0"
}
```

---

### POST /predict

Classify a network flow as BENIGN or an attack type.

**Request body**
```json
{
  "features": [0.0, 0.1, 0.2, ...],   // 35 float values
  "model": "rf"                         // rf | dt | et | xg | stk | knn
}
```

**Response 200**
```json
{
  "prediction": "DoS",
  "confidence": 0.97,
  "model_used": "rf"
}
```

**Possible prediction classes**

| Class | Meaning |
|---|---|
| BENIGN | Normal traffic |
| DoS | Denial-of-Service attack |
| BruteForce | FTP / SSH brute-force |
| PortScan | Port scan |
| WebAttack | SQL injection / XSS / web brute-force |
| Bot | Botnet activity |
| Infiltration | Infiltration attack |

---

### POST /detect-anomaly

Detect whether a network flow is anomalous.

**Request body**
```json
{
  "features": [0.0, 0.1, 0.2, ...]   // 35 float values
}
```

**Response 200**
```json
{
  "is_anomaly": true,
  "anomaly_score": -0.83
}
```

Score guide: `> 0` = normal, `< 0` = anomalous, `≈ -1` = highly anomalous.

---

## curl Examples

### Health check
```bash
curl http://localhost:8000/health
```

### Predict (Random Forest)
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "features": [0.0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35,
                 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75,
                 0.8, 0.85, 0.9, 0.95, 1.0, 0.5, 0.5, 0.5,
                 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
                 0.5, 0.5, 0.5],
    "model": "rf"
  }'
```

### Predict (Stacking ensemble)
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"features": [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8,
                    0.9, 1.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6,
                    0.7, 0.8, 0.9, 1.0, 0.1, 0.2, 0.3, 0.4,
                    0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 0.1, 0.2,
                    0.3, 0.4, 0.5], "model": "stk"}'
```

### Detect anomaly
```bash
curl -X POST http://localhost:8000/detect-anomaly \
  -H "Content-Type: application/json" \
  -d '{"features": [0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99,
                    0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99,
                    0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99,
                    0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99,
                    0.99, 0.99, 0.99]}'
```

---

## Configuration

All settings are in `.env` (see `.env` file for all options):

```env
APP_VERSION=1.0.0
DEBUG=false
HOST=0.0.0.0
PORT=8000
LOG_LEVEL=INFO
```

---

## Extending the Project

The architecture is designed for incremental growth:

| Feature | Where to add |
|---|---|
| **Authentication** | `app/routes/auth.py` + JWT middleware in `main.py` |
| **Rate limiting** | `slowapi` middleware in `main.py` |
| **Kafka streaming** | `app/routes/streaming.py` + `aiokafka` producer |
| **RAG / LLM analysis** | `app/routes/rag.py` + `langchain` + OpenAI |
| **Vector search** | `app/services/vector_service.py` + FAISS / Pinecone |
| **New ML model** | Add path to `config.py`, load in `model_service.py` |
| **New endpoint** | Add `app/routes/<name>.py`, register in `main.py` |
