from uuid import UUID

from fastapi.testclient import TestClient

from app.api.routes import health


def test_liveness_endpoint_returns_healthy_status(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "service": "rescrew-api",
        "version": "0.1.0",
    }


def test_versioned_health_endpoint_returns_healthy_status(client: TestClient) -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["service"] == "rescrew-api"
    assert response.json()["version"] == "0.1.0"


def test_response_includes_server_generated_request_id(client: TestClient) -> None:
    response = client.get("/health")

    request_id = response.headers.get("X-Request-ID")
    assert request_id is not None
    assert str(UUID(request_id)) == request_id


def test_each_request_receives_a_new_request_id(client: TestClient) -> None:
    first = client.get("/health")
    second = client.get("/health")

    assert first.headers["X-Request-ID"] != second.headers["X-Request-ID"]


def test_readiness_endpoint_returns_ready_when_dependencies_are_available(
    client: TestClient,
    monkeypatch,
) -> None:
    async def healthy_database() -> None:
        return None

    async def healthy_redis() -> None:
        return None

    monkeypatch.setattr(health, "ping_database", healthy_database)
    monkeypatch.setattr(health, "ping_redis", healthy_redis)

    response = client.get("/api/v1/health/ready")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ready",
        "checks": {"database": True, "redis": True},
    }


def test_readiness_endpoint_returns_503_when_a_dependency_is_unavailable(
    client: TestClient,
    monkeypatch,
) -> None:
    async def unavailable_database() -> None:
        raise ConnectionError("database unavailable")

    async def healthy_redis() -> None:
        return None

    monkeypatch.setattr(health, "ping_database", unavailable_database)
    monkeypatch.setattr(health, "ping_redis", healthy_redis)

    response = client.get("/api/v1/health/ready")

    assert response.status_code == 503
    assert response.json() == {
        "status": "not_ready",
        "checks": {"database": False, "redis": True},
    }
