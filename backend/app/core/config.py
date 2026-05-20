"""
Central configuration management using Pydantic Settings.
All environment variables are read from .env file or system environment.
"""

from pathlib import Path
from typing import Union
from pydantic_settings import BaseSettings
from pydantic import field_validator


class Settings(BaseSettings):
    # ── App ───────────────────────────────────────────────────────────────────
    APP_NAME: str = "Cyber Threat Detection API"
    APP_VERSION: str = "1.0.0"
    APP_DESCRIPTION: str = (
        "AI-powered Network Intrusion & Anomaly Detection System "
        "trained on the CICIDS2017 dataset."
    )
    DEBUG: bool = False

    # ── Server ────────────────────────────────────────────────────────────────
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # ── Model paths ───────────────────────────────────────────────────────────
    MODELS_DIR: Path = Path("trained_models")

    @property
    def RF_MODEL_PATH(self)      -> Path: return self.MODELS_DIR / "model_rf.pkl"
    @property
    def DT_MODEL_PATH(self)      -> Path: return self.MODELS_DIR / "model_dt.pkl"
    @property
    def ET_MODEL_PATH(self)      -> Path: return self.MODELS_DIR / "model_et.pkl"
    @property
    def XG_MODEL_PATH(self)      -> Path: return self.MODELS_DIR / "model_xg.pkl"
    @property
    def STK_MODEL_PATH(self)     -> Path: return self.MODELS_DIR / "model_stk.pkl"
    @property
    def KNN_MODEL_PATH(self)     -> Path: return self.MODELS_DIR / "model_knn.pkl"
    @property
    def ANOMALY_MODEL_PATH(self) -> Path: return self.MODELS_DIR / "model_isolation_forest.pkl"
    @property
    def ENCODER_PATH(self)       -> Path: return self.MODELS_DIR / "label_encoder.pkl"
    @property
    def FEATURE_LIST_PATH(self)  -> Path: return self.MODELS_DIR / "feature_list.json"
    @property
    def NORM_PARAMS_PATH(self)   -> Path: return self.MODELS_DIR / "norm_params.json"

    # ── CORS ──────────────────────────────────────────────────────────────────
    # Accepts either a JSON array OR a comma-separated string in .env:
    #   ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
    ALLOWED_ORIGINS: Union[list[str], str] = ["http://localhost:3000"]
    ALLOWED_METHODS: list[str] = ["GET", "POST", "OPTIONS"]
    ALLOWED_HEADERS: list[str] = ["Content-Type", "Authorization"]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: Union[str, list]) -> list[str]:
        """Parse comma-separated string into list, or pass list through as-is."""
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v

    # ── Logging ───────────────────────────────────────────────────────────────
    LOG_LEVEL: str = "INFO"
    LOG_DIR: Path = Path("logs")
    LOG_FILE: str = "app.log"

    @property
    def LOG_FILE_PATH(self) -> Path:
        return self.LOG_DIR / self.LOG_FILE

    # ── Future: Auth ─────────────────────────────────────────────────────────
    # SECRET_KEY: str = "change-me-in-production"
    # ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # ── Future: RAG / LLM ────────────────────────────────────────────────────
    # OPENAI_API_KEY: str = ""
    # PINECONE_API_KEY: str = ""
    # PINECONE_ENV: str = ""

    # ── Future: Kafka ────────────────────────────────────────────────────────
    # KAFKA_BOOTSTRAP_SERVERS: str = "localhost:9092"
    # KAFKA_TOPIC: str = "threat-events"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
