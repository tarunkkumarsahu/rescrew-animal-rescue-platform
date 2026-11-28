import asyncio
from typing import Literal

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.core.config import get_settings
from app.core.database import ping_database
from app.core.redis_client import ping_redis


router = APIRouter()


class HealthResponse(BaseModel):
    status: Literal["healthy"] = "healthy"
    service: str
    version: str


class ReadinessResponse(BaseModel):
    status: Literal["ready", "not_ready"]
    checks: dict[str, bool]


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


@router.get(
    "/api/v1/health/ready",
    response_model=ReadinessResponse,
    responses={503: {"model": ReadinessResponse, "description": "A dependency is unavailable."}},
    tags=["Health"],
)
async def readiness_check() -> ReadinessResponse | JSONResponse:
    """Report ready only when both PostgreSQL and Redis answer health checks."""
    database_result, redis_result = await asyncio.gather(
        ping_database(),
        ping_redis(),
        return_exceptions=True,
    )

    checks = {
        "database": not isinstance(database_result, BaseException),
        "redis": not isinstance(redis_result, BaseException),
    }
    state: Literal["ready", "not_ready"] = "ready" if all(checks.values()) else "not_ready"
    payload = ReadinessResponse(status=state, checks=checks)

    if state == "not_ready":
        return JSONResponse(status_code=503, content=payload.model_dump())

    return payload
