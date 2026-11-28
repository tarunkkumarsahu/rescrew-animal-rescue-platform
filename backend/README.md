# RESCREW API

FastAPI backend for the RESCREW animal rescue coordination platform.

> **Current scope:** The API foundation includes configuration, structured JSON request logging, request IDs, health/readiness endpoints, async PostgreSQL and Redis clients, and Alembic migrations. Authentication, application domain tables, SOS reporting, rescue operations, and notification workflows are not implemented yet.

## Requirements

- Python 3.11 or newer
- Docker Desktop with Docker Compose V2
- Git

## 1. Start local infrastructure

Run these commands from the repository root (the folder containing `compose.yaml`).

### Windows PowerShell

```powershell
Copy-Item .env.example .env
docker compose config
docker compose up -d
docker compose ps
```

### macOS / Linux

```bash
cp .env.example .env
docker compose config
docker compose up -d
docker compose ps
```

Compose starts:

| Service | Container image | Local address |
|---|---|---|
| PostgreSQL + PostGIS | `postgis/postgis:18-3.7` | `127.0.0.1:5432` |
| Redis | `redis:8.12.0-alpine` | `127.0.0.1:6379` |

Both services have health checks and named persistent volumes. Ports are bound to localhost for local development.

Optional service checks from the repository root:

```powershell
docker compose exec db psql -U rescrew -d rescrew -c "SELECT PostGIS_Full_Version();"
docker compose exec redis redis-cli ping
```

The Redis command should return `PONG`.

## 2. Set up the Python backend

Change into the `backend/` directory.

### Windows PowerShell

```powershell
python --version
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -e ".[dev]"
Copy-Item .env.example .env
```

If PowerShell blocks virtual-environment activation:

```powershell
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
```

### macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -e ".[dev]"
cp .env.example .env
```

The backend `.env` file must use the same local database password as the root `.env` file. The checked-in examples use the same development-only value. If you change `POSTGRES_PASSWORD` in the root file, update the password inside `RESCREW_DATABASE_URL` in `backend/.env` as well.

## 3. Run database migrations

From the `backend/` directory, with the virtual environment active and Compose services healthy:

```powershell
alembic upgrade head
```

The first migration enables the PostGIS extension. Application domain tables will be added in later feature tasks.

To view migration status:

```powershell
alembic current
alembic history
```

## 4. Run the API

From the `backend/` directory:

```powershell
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`.

## Available endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Lightweight liveness probe; does not require DB/Redis |
| GET | `/api/v1/health` | Versioned API liveness response |
| GET | `/api/v1/health/ready` | Checks PostgreSQL and Redis connectivity |
| GET | `/docs` | Interactive Swagger UI |
| GET | `/redoc` | ReDoc API reference |
| GET | `/api/v1/openapi.json` | OpenAPI schema |

When both dependencies respond, `/api/v1/health/ready` returns HTTP 200:

```json
{
  "status": "ready",
  "checks": {
    "database": true,
    "redis": true
  }
}
```

If either dependency is unavailable, the readiness endpoint returns HTTP 503. The liveness endpoint remains available so process health can be distinguished from dependency readiness.

Successful API responses include a server-generated `X-Request-ID` header. Use it to correlate a response with the request summary in server logs.

## Database and cache components

- SQLAlchemy async engine and session factory: `app/core/database.py`
- Redis async client: `app/core/redis_client.py`
- Alembic configuration: `alembic.ini`
- Async migration environment: `migrations/env.py`
- Initial PostGIS migration: `migrations/versions/0001_enable_postgis.py`

No application tables for users, incidents, animals, cases, or assignments exist yet.

## Tests, lint and formatting

Run from the `backend/` directory:

```powershell
pytest
ruff check .
ruff format --check .
```

Tests mock database/cache connectivity for readiness behavior, so the unit test suite does not require Docker services to be running.

## Configuration

Settings use the `RESCREW_` environment variable prefix and are loaded from `backend/.env`.

| Variable | Default | Description |
|---|---|---|
| `RESCREW_APP_NAME` | `rescrew-api` | Service identifier |
| `RESCREW_APP_VERSION` | `0.1.0` | API version |
| `RESCREW_APP_ENV` | `development` | Runtime environment |
| `RESCREW_LOG_LEVEL` | `INFO` | Log level |
| `RESCREW_DATABASE_URL` | Local async PostgreSQL URL | SQLAlchemy connection |
| `RESCREW_REDIS_URL` | `redis://127.0.0.1:6379/0` | Redis connection |

Root Compose configuration is loaded from the root `.env` file. The backend reads its own `backend/.env` file. Both example files contain local-development values only. Never commit real credentials, tokens, personal data, animal medical details, or sensitive rescue locations.

## Stop local infrastructure

From the repository root:

```powershell
docker compose down
```

This stops and removes containers but preserves named volumes and local database/cache data.

> **Data-loss warning:** `docker compose down -v` also deletes the named PostgreSQL and Redis volumes. Use it only when you intentionally want to erase all local database and cache data.

## Project structure

```text
backend/
├── app/
│   ├── api/routes/
│   │   └── health.py
│   ├── core/
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── logging.py
│   │   └── redis_client.py
│   └── main.py
├── migrations/
│   ├── versions/
│   │   └── 0001_enable_postgis.py
│   ├── env.py
│   └── script.py.mako
├── tests/
├── alembic.ini
├── .env.example
└── pyproject.toml
```

## Next backend milestones

1. Authentication, sessions, roles, and organization-scoped authorization.
2. NGO and volunteer onboarding.
3. Incident and SOS reporting workflows.
4. Animal, case, assignment, shelter, and care domain models.
