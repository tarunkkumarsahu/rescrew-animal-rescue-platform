import asyncio
import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from time import perf_counter
from uuid import uuid4

from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse

from app.api.routes.health import router as health_router
from app.auth.routes import router as auth_router
from app.auth.service import AuthError
from app.core.config import get_settings
from app.core.database import dispose_database
from app.core.logging import configure_logging
from app.core.redis_client import close_redis


logger = logging.getLogger("rescrew.api")


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Release database and Redis pools when the API process stops."""
    try:
        yield
    finally:
        await asyncio.gather(
            dispose_database(),
            close_redis(),
            return_exceptions=True,
        )


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()
    configure_logging(settings.log_level)

    application = FastAPI(
        title="RESCREW API",
        description="API foundation for the RESCREW animal rescue coordination platform.",
        version=settings.app_version,
        openapi_url="/api/v1/openapi.json",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    @application.exception_handler(AuthError)
    async def handle_auth_error(_: Request, exc: AuthError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.message},
        )

    @application.middleware("http")
    async def request_logging_middleware(request: Request, call_next) -> Response:
        request_id = str(uuid4())
        request.state.request_id = request_id
        started_at = perf_counter()

        try:
            response = await call_next(request)
        except Exception as exc:
            logger.error(
                "http_request_failed",
                extra={
                    "request_id": request_id,
                    "method": request.method,
                    "route": "unresolved",
                    "exception_type": type(exc).__name__,
                },
            )
            raise

        route = request.scope.get("route")
        route_template = getattr(route, "path", "unmatched")
        duration_ms = round((perf_counter() - started_at) * 1000, 2)

        response.headers["X-Request-ID"] = request_id
        logger.info(
            "http_request_completed",
            extra={
                "request_id": request_id,
                "method": request.method,
                "route": route_template,
                "status_code": response.status_code,
                "duration_ms": duration_ms,
            },
        )
        return response

    application.include_router(health_router)
    application.include_router(auth_router)
    return application


app = create_app()
