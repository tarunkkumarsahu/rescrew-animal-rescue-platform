# RESCREW API

Initial FastAPI backend foundation for the RESCREW animal rescue coordination platform.

> **Current scope:** This service currently provides application configuration, structured JSON request logging, request correlation IDs, health endpoints, and automated tests. Authentication, database integration, SOS reporting, rescue operations, and notification workflows are not implemented yet.

## Requirements

- Python 3.11 or newer
- pip
- Git

## Setup — Windows PowerShell

Run these commands from the repository's `backend/` directory:

```powershell
python --version  # Confirm Python 3.11 or newer
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -e ".[dev]"
Copy-Item .env.example .env
```

If PowerShell blocks virtual-environment activation, use the Python executable directly:

```powershell
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

## Setup — macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -e ".[dev]"
cp .env.example .env
```

## Run the API

From the `backend/` directory with the virtual environment activated:

```bash
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`.

## Available endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Lightweight liveness probe |
| GET | `/api/v1/health` | Versioned API health response |
| GET | `/docs` | Interactive Swagger UI |
| GET | `/redoc` | ReDoc API reference |
| GET | `/api/v1/openapi.json` | OpenAPI schema |

Successful API responses include a server-generated `X-Request-ID` header. Use this ID to correlate a response with its request summary in the server logs.

## Run tests

```bash
pytest
```

## Lint and format checks

```bash
ruff check .
ruff format --check .
```

To apply Ruff formatting locally:

```bash
ruff format .
```

## Configuration

Settings are read from environment variables with the `RESCREW_` prefix. For local development, copy `.env.example` to `.env`.

| Variable | Default | Description |
|---|---|---|
| `RESCREW_APP_NAME` | `rescrew-api` | Service identifier |
| `RESCREW_APP_VERSION` | `0.1.0` | API version |
| `RESCREW_APP_ENV` | `development` | Runtime environment |
| `RESCREW_LOG_LEVEL` | `INFO` | Log level |

Never commit real credentials, tokens, personal data, animal medical details, or sensitive rescue locations. The example environment file contains no secrets.

## Project structure

```text
backend/
├── app/
│   ├── api/
│   │   └── routes/
│   │       └── health.py
│   ├── core/
│   │   ├── config.py
│   │   └── logging.py
│   └── main.py
├── tests/
│   ├── conftest.py
│   └── test_health.py
├── .env.example
└── pyproject.toml
```

## Next backend milestones

1. PostgreSQL and PostGIS connection lifecycle.
2. Database migrations and persistence layer.
3. Authentication, sessions, roles, and organization-scoped authorization.
4. Organization and volunteer onboarding.
5. Incident and SOS reporting workflows.
