"""
Application Configuration
"""
from pydantic_settings import BaseSettings
from typing import List
import os
from pathlib import Path


class Settings(BaseSettings):
    # Environment
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"
    
    # API
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "SyntheticLake"
    VERSION: str = "1.0.0"
    
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql://postgres:postgres@postgres:5432/syntheticlake"
    )
    
    # Redis
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://redis:6379/0")
    
    # JWT
    JWT_SECRET: str = os.getenv("JWT_SECRET", "change-this-secret-key-in-production-use-openssl-rand-hex-32")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Stripe
    STRIPE_SECRET_KEY: str = os.getenv("STRIPE_SECRET_KEY", "")
    STRIPE_WEBHOOK_SECRET: str = os.getenv("STRIPE_WEBHOOK_SECRET", "")
    STRIPE_PRICE_PRO_MONTHLY: str = os.getenv("STRIPE_PRICE_PRO_MONTHLY", "")
    STRIPE_PRICE_BUSINESS_MONTHLY: str = os.getenv("STRIPE_PRICE_BUSINESS_MONTHLY", "")
    
    # S3/MinIO
    S3_ENDPOINT: str = os.getenv("S3_ENDPOINT", "http://minio:9000")
    S3_ACCESS_KEY: str = os.getenv("S3_ACCESS_KEY", "minioadmin")
    S3_SECRET_KEY: str = os.getenv("S3_SECRET_KEY", "minioadmin")
    S3_BUCKET: str = "syntheticlake-datasets"
    S3_REGION: str = "us-east-1"
    S3_USE_SSL: bool = os.getenv("S3_USE_SSL", "false").lower() == "true"
    
    # Email
    SENDGRID_API_KEY: str = os.getenv("SENDGRID_API_KEY", "")
    FROM_EMAIL: str = os.getenv("FROM_EMAIL", "noreply@syntheticlake.com")
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173")
    
    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "https://syntheticlake.com",
        "https://www.syntheticlake.com",
    ]
    
    # Usage Limits (rows per month)
    FREE_PLAN_LIMIT: int = 10_000
    PRO_PLAN_LIMIT: int = 100_000
    BUSINESS_PLAN_LIMIT: int = 1_000_000
    
    # Generation Limits (single dataset)
    FREE_MAX_ROWS_PER_DATASET: int = 5_000
    PRO_MAX_ROWS_PER_DATASET: int = 50_000
    BUSINESS_MAX_ROWS_PER_DATASET: int = 500_000
    
    # Celery
    CELERY_BROKER_URL: str = os.getenv("REDIS_URL", "redis://redis:6379/0")
    CELERY_RESULT_BACKEND: str = os.getenv("REDIS_URL", "redis://redis:6379/0")
    
    # Monitoring
    SENTRY_DSN: str = os.getenv("SENTRY_DSN", "")
    
    # Groq AI Integration (FREE & FAST!)
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    GROQ_MAX_TOKENS: int = int(os.getenv("GROQ_MAX_TOKENS", "2000"))
    GROQ_TEMPERATURE: float = float(os.getenv("GROQ_TEMPERATURE", "0.3"))
    
    # File paths
    TEMP_DIR: Path = Path("/app/temp")
    OUTPUT_DIR: Path = Path("/app/outputs")
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

