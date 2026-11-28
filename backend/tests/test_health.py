from uuid import UUID

from fastapi.testclient import TestClient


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
