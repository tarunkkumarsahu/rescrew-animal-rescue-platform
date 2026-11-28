import asyncio
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends
from sqlalchemy import select

from app.auth.permissions import require_org_role, require_platform_admin
from app.auth.security import hash_refresh_token
from app.models.identity import Membership, Organization, Session, User


platform_admin_dependency = require_platform_admin()
ngo_admin_dependency = require_org_role("ngo_admin")


def register_user(client, email: str = "citizen@example.com") -> dict:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "display_name": "Test Citizen",
            "password": "SecurePass123!Change",
        },
    )
    assert response.status_code == 201
    return response.json()


def test_register_creates_citizen_and_argon2_password_hash(client) -> None:
    result = register_user(client)

    assert result["token_type"] == "bearer"
    assert result["access_token_expires_in"] == 15 * 60
    assert result["user"]["email"] == "citizen@example.com"
    assert result["user"]["is_platform_admin"] is False

    async def read_hash() -> str:
        async with client.app.state.test_session_factory() as db:
            user = await db.scalar(
                select(User).where(User.email == "citizen@example.com")
            )
            assert user is not None
            return user.password_hash

    stored_hash = asyncio.run(read_hash())
    assert stored_hash.startswith("$argon2")


def test_public_registration_cannot_assign_privileged_roles(client) -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "attacker@example.com",
            "display_name": "Not an admin",
            "password": "SecurePass123!Change",
            "is_platform_admin": True,
            "role": "ngo_admin",
        },
    )

    assert response.status_code == 422


def test_duplicate_email_is_rejected(client) -> None:
    register_user(client)
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "CITIZEN@example.com",
            "display_name": "Another Citizen",
            "password": "SecurePass123!Change",
        },
    )

    assert response.status_code == 409


def test_login_rejects_invalid_credentials(client) -> None:
    register_user(client)

    response = client.post(
        "/api/v1/auth/login",
        json={"email": "citizen@example.com", "password": "wrong-password"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password."


def test_refresh_rotates_token_and_reuse_revokes_session_family(client) -> None:
    original = register_user(client)
    refreshed = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": original["refresh_token"]},
    )

    assert refreshed.status_code == 200
    rotated = refreshed.json()
    assert rotated["refresh_token"] != original["refresh_token"]
    assert client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {original['access_token']}"},
    ).status_code == 401

    replay = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": original["refresh_token"]},
    )
    assert replay.status_code == 401

    family_access = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {rotated['access_token']}"},
    )
    assert family_access.status_code == 401


def test_logout_revokes_current_access_session(client) -> None:
    tokens = register_user(client)
    headers = {"Authorization": f"Bearer {tokens['access_token']}"}

    response = client.post("/api/v1/auth/logout", headers=headers)
    assert response.status_code == 200
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 401


def test_user_can_revoke_only_their_own_sessions(client) -> None:
    first = register_user(client)
    second_login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "citizen@example.com",
            "password": "SecurePass123!Change",
        },
    ).json()
    first_headers = {"Authorization": f"Bearer {first['access_token']}"}
    second_headers = {"Authorization": f"Bearer {second_login['access_token']}"}

    sessions = client.get("/api/v1/auth/sessions", headers=first_headers)
    assert sessions.status_code == 200
    assert len(sessions.json()) == 2

    second_session_id = next(
        item["id"] for item in sessions.json() if not item["is_current"]
    )
    revoke = client.delete(
        f"/api/v1/auth/sessions/{second_session_id}",
        headers=first_headers,
    )
    assert revoke.status_code == 200
    assert client.get("/api/v1/auth/me", headers=second_headers).status_code == 401

    other_user = register_user(client, "other@example.com")
    foreign_revoke = client.delete(
        f"/api/v1/auth/sessions/{sessions.json()[0]['id']}",
        headers={"Authorization": f"Bearer {other_user['access_token']}"},
    )
    assert foreign_revoke.status_code == 404


def test_organization_permissions_enforce_membership_and_role(client) -> None:
    tokens = register_user(client)
    user_id = tokens["user"]["id"]

    async def seed_membership(role: str) -> str:
        async with client.app.state.test_session_factory() as db:
            organization = Organization(
                name="Verified Rescue NGO",
                organization_type="ngo",
                verification_status="verified",
            )
            db.add(organization)
            await db.flush()
            db.add(
                Membership(
                    user_id=UUID(user_id),
                    organization_id=organization.id,
                    role=role,
                    membership_status="active",
                )
            )
            await db.commit()
            return str(organization.id)

    organization_id = asyncio.run(seed_membership("ngo_admin"))
    router = APIRouter()

    @router.get("/test/org/{organization_id}")
    async def organization_admin_only(
        membership: Membership = Depends(ngo_admin_dependency),
    ):
        return {"role": membership.role}

    client.app.include_router(router)
    headers = {"Authorization": f"Bearer {tokens['access_token']}"}

    allowed = client.get(f"/test/org/{organization_id}", headers=headers)
    assert allowed.status_code == 200
    assert allowed.json()["role"] == "ngo_admin"

    denied = client.get(f"/test/org/{uuid4()}", headers=headers)
    assert denied.status_code == 403


def test_platform_admin_permission_is_not_granted_to_citizen(client) -> None:
    tokens = register_user(client)
    router = APIRouter()

    @router.get("/test/platform-admin")
    async def platform_admin_only(
        user: User = Depends(platform_admin_dependency),
    ):
        return {"is_platform_admin": user.is_platform_admin}

    client.app.include_router(router)
    response = client.get(
        "/test/platform-admin",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )

    assert response.status_code == 403


def test_organization_permission_rejects_wrong_role_and_pending_membership(client) -> None:
    tokens = register_user(client)
    user_id = UUID(tokens["user"]["id"])

    async def seed_pending_volunteer_membership() -> str:
        async with client.app.state.test_session_factory() as db:
            organization = Organization(
                name="Pending Rescue Partner",
                organization_type="ngo",
                verification_status="verified",
            )
            db.add(organization)
            await db.flush()
            db.add(
                Membership(
                    user_id=user_id,
                    organization_id=organization.id,
                    role="volunteer",
                    membership_status="pending",
                )
            )
            await db.commit()
            return str(organization.id)

    organization_id = asyncio.run(seed_pending_volunteer_membership())
    router = APIRouter()

    @router.get("/test/pending-org/{organization_id}")
    async def organization_admin_only(
        membership: Membership = Depends(ngo_admin_dependency),
    ):
        return {"role": membership.role}

    client.app.include_router(router)
    response = client.get(
        f"/test/pending-org/{organization_id}",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )

    assert response.status_code == 403


def test_bootstrapped_platform_admin_passes_global_admin_check(client) -> None:
    tokens = register_user(client)

    async def promote_user() -> None:
        async with client.app.state.test_session_factory() as db:
            user = await db.get(User, UUID(tokens["user"]["id"]))
            assert user is not None
            user.is_platform_admin = True
            await db.commit()

    asyncio.run(promote_user())
    router = APIRouter()

    @router.get("/test/platform-admin-allowed")
    async def platform_admin_only(
        user: User = Depends(platform_admin_dependency),
    ):
        return {"is_platform_admin": user.is_platform_admin}

    client.app.include_router(router)
    response = client.get(
        "/test/platform-admin-allowed",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )

    assert response.status_code == 200
    assert response.json()["is_platform_admin"] is True


def test_refresh_token_is_stored_as_hash_only(client) -> None:
    tokens = register_user(client)
    user_id = UUID(tokens["user"]["id"])

    async def read_refresh_hash() -> str:
        async with client.app.state.test_session_factory() as db:
            session = await db.scalar(select(Session).where(Session.user_id == user_id))
            assert session is not None
            return session.refresh_token_hash

    stored_hash = asyncio.run(read_refresh_hash())
    assert stored_hash == hash_refresh_token(tokens["refresh_token"])
    assert stored_hash != tokens["refresh_token"]
