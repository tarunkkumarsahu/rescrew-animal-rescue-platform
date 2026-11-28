from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.core.config import get_settings


router = APIRouter()


class HealthResponse(BaseModel):
    status: Literal["healthy"] = "healthy"
    service: str
    version: str


def build_health_response() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        service=settings.app_name,
        version=settings.app_version,
    )


@router.get("/health", response_model=HealthResponse, include_in_schema=False)
async def liveness_check() -> HealthResponse:
    """Lightweight liveness endpoint for local and platform health probes."""
    return build_health_response()


@router.get("/api/v1/health", response_model=HealthResponse, tags=["Health"])
async def versioned_health_check() -> HealthResponse:
    """Versioned API health endpoint."""
    return build_health_response()
