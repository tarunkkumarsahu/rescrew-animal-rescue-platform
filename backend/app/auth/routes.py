from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import AuthContext, get_auth_context, get_current_user
from app.auth.schemas import (
    CurrentUserRead,
    LoginRequest,
    MembershipRead,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    SessionRead,
    TokenResponse,
)
from app.auth.service import (
    list_active_sessions,
    login_user,
    register_citizen,
    revoke_session,
    revoke_user_session,
    rotate_refresh_token,
)
from app.core.database import get_db_session
from app.models.identity import Membership, Organization, User


router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])


def _user_agent(request: Request) -> str | None:
    return request.headers.get("user-agent")


def _token_response(data: dict) -> TokenResponse:
    public_data = {key: value for key, value in data.items() if not key.startswith("_")}
    return TokenResponse(**public_data)


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    payload: RegisterRequest,
    request: Request,
    db: AsyncSession = Depends(get_db_session),
) -> TokenResponse:
    tokens = await register_citizen(
        db,
        str(payload.email),
        payload.display_name,
        payload.password,
        _user_agent(request),
    )
    return _token_response(tokens)


@router.post("/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    request: Request,
    db: AsyncSession = Depends(get_db_session),
) -> TokenResponse:
    tokens = await login_user(
        db,
        str(payload.email),
        payload.password,
        _user_agent(request),
    )
    return _token_response(tokens)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    payload: RefreshRequest,
    request: Request,
    db: AsyncSession = Depends(get_db_session),
) -> TokenResponse:
    tokens = await rotate_refresh_token(db, payload.refresh_token, _user_agent(request))
    return _token_response(tokens)


@router.post("/logout", response_model=MessageResponse)
async def logout(
    context: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db_session),
) -> MessageResponse:
    await revoke_session(db, context.session, "logout")
    return MessageResponse(message="This session has been signed out.")


@router.get("/me", response_model=CurrentUserRead)
async def me(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> CurrentUserRead:
    statement = (
        select(Membership, Organization)
        .join(Organization, Organization.id == Membership.organization_id)
        .where(Membership.user_id == user.id)
        .order_by(Organization.name)
    )
    rows = (await db.execute(statement)).all()
    memberships = [
        MembershipRead(
            organization_id=membership.organization_id,
            organization_name=organization.name,
            organization_type=organization.organization_type,
            organization_status=organization.verification_status,
            role=membership.role,
            membership_status=membership.membership_status,
        )
        for membership, organization in rows
    ]
    return CurrentUserRead(
        id=user.id,
        email=user.email,
        display_name=user.display_name,
        is_platform_admin=user.is_platform_admin,
        created_at=user.created_at,
        memberships=memberships,
    )


@router.get("/sessions", response_model=list[SessionRead])
async def sessions(
    context: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db_session),
) -> list[SessionRead]:
    active_sessions = await list_active_sessions(db, context.user.id)
    return [
        SessionRead(
            id=item.id,
            created_at=item.created_at,
            last_used_at=item.last_used_at,
            expires_at=item.expires_at,
            is_current=item.id == context.session.id,
        )
        for item in active_sessions
    ]


@router.delete("/sessions/{session_id}", response_model=MessageResponse)
async def revoke_session_by_id(
    session_id: UUID,
    context: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db_session),
) -> MessageResponse:
    revoked = await revoke_user_session(db, context.user.id, session_id)
    if not revoked:
        raise HTTPException(status_code=404, detail="Session not found.")
    return MessageResponse(message="Session revoked.")


@router.get("/organizations/{organization_id}/membership", response_model=MembershipRead)
async def my_organization_membership(
    organization_id: UUID,
    context: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db_session),
) -> MembershipRead:
    statement = (
        select(Membership, Organization)
        .join(Organization, Organization.id == Membership.organization_id)
        .where(
            Membership.user_id == context.user.id,
            Membership.organization_id == organization_id,
        )
    )
    row = (await db.execute(statement)).one_or_none()
    if row is None:
        raise HTTPException(status_code=404, detail="Organization membership not found.")
    membership, organization = row
    return MembershipRead(
        organization_id=membership.organization_id,
        organization_name=organization.name,
        organization_type=organization.organization_type,
        organization_status=organization.verification_status,
        role=membership.role,
        membership_status=membership.membership_status,
    )
