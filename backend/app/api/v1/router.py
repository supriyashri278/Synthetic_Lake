"""
API v1 Router - combines all endpoint routers
"""
from fastapi import APIRouter

from app.api.v1.endpoints import auth, datasets, analytics, gpt

api_router = APIRouter()

# Include endpoint routers
api_router.include_router(
    auth.router,
    prefix="/auth",
    tags=["Authentication"]
)

api_router.include_router(
    datasets.router,
    prefix="/datasets",
    tags=["Datasets"]
)

api_router.include_router(
    analytics.router,
    prefix="/analytics",
    tags=["Analytics"]
)

api_router.include_router(
    gpt.router,
    prefix="/gpt",
    tags=["AI & GPT"]
)
