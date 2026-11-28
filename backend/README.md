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


## Authentication and authorization (RES-010 / RES-011)

### Public registration and login

Public registration creates a **citizen account only**. It cannot assign a platform-admin or organization role.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Create a citizen account and start a session |
| POST | `/api/v1/auth/login` | Authenticate with email and password |
| POST | `/api/v1/auth/refresh` | Rotate an opaque refresh token |
| POST | `/api/v1/auth/logout` | Revoke the current session |
| GET | `/api/v1/auth/me` | Return the authenticated user and memberships |
| GET | `/api/v1/auth/sessions` | List the current user's active sessions |
| DELETE | `/api/v1/auth/sessions/{session_id}` | Revoke one of the current user's sessions |
| GET | `/api/v1/auth/organizations/{organization_id}/membership` | Read the caller's own membership in an organization |

Passwords must contain at least 12 characters and are stored as Argon2 hashes. Login failures use a generic invalid-email-or-password response.

### Example registration

```json
{
  "email": "citizen@example.com",
  "display_name": "Example Citizen",
  "password": "Use-A-Long-Unique-Password"
}
```

A successful registration returns a short-lived access token, an opaque refresh token, and the created user profile. The raw refresh token is returned only to the client; the database stores its SHA-256 hash.

### Token and session behavior

- Access tokens are signed JWTs with a 15-minute default lifetime.
- Every access token includes a session ID and is checked against an active, unrevoked database session on each authenticated request.
- Refresh tokens are opaque random values, stored only as hashes, and rotated every time they are used.
- Reuse of a previously rotated refresh token revokes the entire related session family.
- Logging out or revoking a session immediately makes access tokens for that session unusable.
- Default refresh-token lifetime is 30 days.

**Client storage:** Native mobile clients should store refresh tokens in OS-backed secure storage. Do not put refresh tokens in browser localStorage. The web application should use a backend-for-frontend or secure HttpOnly cookie integration before browser login is released. Always use HTTPS outside local development.

### Role model

- `citizen` is the only role granted by public registration.
- `platform_admin` is a global account privilege and cannot be requested from public registration.
- Organization roles are attached to a user + organization membership: `ngo_admin`, `ngo_coordinator`, `volunteer`, `shelter_manager`, `veterinarian`, and `clinic_staff`.
- Organization-protected routes require an active membership, an allowed role, and a verified organization.
- Users can belong to multiple organizations. Cross-organization access is not implied.
- Full organization registration, verification, and invitation workflows are separate follow-up work.

### Bootstrap the first platform administrator

There is deliberately no public admin-registration endpoint. After the identity migration has run, use an interactive local terminal from the `backend/` directory:

```powershell
python -m scripts.create_platform_admin
```

The command prompts for an email, display name, and password (minimum 12 characters). Restrict access to this command and database credentials. It is intended for controlled operator use only.

### JWT secret configuration

The checked-in development example contains a local-only JWT secret. Do not reuse it outside local development.

Generate a new value:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Set the generated value as `RESCREW_JWT_SECRET_KEY` in `backend/.env`. Staging and production settings reject the development default.

### Security work still required before public launch

This milestone does not implement email/phone verification, password reset, login/registration rate limiting, account recovery, web HttpOnly-cookie integration, or a formal account deletion/retention workflow. These must be designed and tested before public production use. Organization onboarding and invitations are handled in RES-012/013.

## Authentication and authorization (RES-010 / RES-011)

### Public registration and login

Public registration creates a **citizen account only**. It cannot assign a platform-admin or organization role.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/v1/auth/register | Create a citizen account and start a session |
| POST | /api/v1/auth/login | Authenticate with email and password |
| POST | /api/v1/auth/refresh | Rotate an opaque refresh token |
| POST | /api/v1/auth/logout | Revoke the current session |
| GET | /api/v1/auth/me | Return the authenticated user and memberships |
| GET | /api/v1/auth/sessions | List the current user's active sessions |
| DELETE | /api/v1/auth/sessions/{session_id} | Revoke one of the current user's sessions |
| GET | /api/v1/auth/organizations/{organization_id}/membership | Read the caller's own membership in an organization |

Passwords must contain at least 12 characters and are stored as Argon2 hashes. Login failures use a generic invalid-email-or-password response.

### Example registration

```json
{
  "email": "citizen@example.com",
  "display_name": "Example Citizen",
  "password": "Use-A-Long-Unique-Password"
}
```

A successful registration returns a short-lived access token, an opaque refresh token, and the created user profile. The raw refresh token is returned only to the client; the database stores its SHA-256 hash.

### Token and session behavior

- Access tokens are signed JWTs with a 15-minute default lifetime.
- Every access token includes a session ID and is checked against an active, unrevoked database session on each authenticated request.
- Refresh tokens are opaque random values, stored only as hashes, and rotated every time they are used.
- Reuse of a previously rotated refresh token revokes the entire related session family.
- Logging out or revoking a session immediately makes access tokens for that session unusable.
- Default refresh-token lifetime is 30 days.

**Client storage:** Native mobile clients should store refresh tokens in OS-backed secure storage. Do not put refresh tokens in browser localStorage. The web application should use a backend-for-frontend or secure HttpOnly cookie integration before browser login is released. Always use HTTPS outside local development.

### Role model

- citizen is the only role granted by public registration.
- platform_admin is a global account privilege and cannot be requested from public registration.
- Organization roles are attached to a user + organization membership: ngo_admin, ngo_coordinator, volunteer, shelter_manager, veterinarian, and clinic_staff.
- Organization-protected routes require an active membership, an allowed role, and a verified organization.
- Users can belong to multiple organizations. Cross-organization access is not implied.
- Full organization registration, verification, and invitation workflows are separate follow-up work.

### Bootstrap the first platform administrator

There is deliberately no public admin-registration endpoint. After the identity migration has run, use an interactive local terminal from the backend/ directory:

```powershell
python -m scripts.create_platform_admin
```

The command prompts for an email, display name, and password (minimum 12 characters). Restrict access to this command and database credentials. It is intended for controlled operator use only.

### JWT secret configuration

The checked-in development example contains a local-only JWT secret. Do not reuse it outside local development.

Generate a new value:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Set the generated value as RESCREW_JWT_SECRET_KEY in backend/.env. Staging and production settings reject the development default.

### Security work still required before public launch

This milestone does not implement email/phone verification, password reset, login/registration rate limiting, account recovery, web HttpOnly-cookie integration, or a formal account deletion/retention workflow. These must be designed and tested before public production use. Organization onboarding and invitations are handled in RES-012/013.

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
