import json
import logging
import sys
from datetime import UTC, datetime
from typing import Any


_SAFE_EXTRA_FIELDS = (
    "request_id",
    "method",
    "route",
    "status_code",
    "duration_ms",
    "exception_type",
)


class JsonFormatter(logging.Formatter):
    """Format log records as compact JSON without serializing arbitrary extras."""

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.now(UTC).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }

        for field in _SAFE_EXTRA_FIELDS:
            value = getattr(record, field, None)
            if value is not None:
                payload[field] = value

        if record.exc_info:
            payload["exception_type"] = record.exc_info[0].__name__

        return json.dumps(payload, separators=(",", ":"), default=str)


def configure_logging(log_level: str) -> None:
    """Configure one JSON stream handler for application logs."""
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(JsonFormatter())

    logging.basicConfig(
        level=log_level,
        handlers=[handler],
        force=True,
    )

    # Request summaries are emitted by the application middleware. Disable
    # Uvicorn's default access logger to avoid duplicate or overly detailed logs.
    logging.getLogger("uvicorn.access").disabled = True
