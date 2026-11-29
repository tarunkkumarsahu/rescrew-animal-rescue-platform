from collections.abc import Callable
from uuid import UUID

from fastapi import Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import AuthContext, get_auth_context
from app.core.database import get_db_session
from app.models.identity import Membership, Organization, User


def require_platform_admin() -> Callable:
    """Build a dependency that only allows a platform administrator."""

    async def dependency(context: AuthContext = Depends(get_auth_context)) -> User:
        if not context.user.is_platform_admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Platform administrator access required.",
            )
        return context.user

    return dependency


def require_org_role(*allowed_roles: str) -> Callable:
    """Require an active membership and an allowed role in the requested organization."""
    if not allowed_roles:
        raise ValueError("At least one organization role must be specified.")

    async def dependency(
        organization_id: UUID,
        context: AuthContext = Depends(get_auth_context),
        db: AsyncSession = Depends(get_db_session),
    ) -> Membership:
        statement = (
            select(Membership)
            .join(Organization, Organization.id == Membership.organization_id)
            .where(
                Membership.user_id == context.user.id,
                Membership.organization_id == organization_id,
                Membership.membership_status == "active",
                Membership.role.in_(allowed_roles),
                Organization.verification_status == "verified",
            )
        )
        membership = await db.scalar(statement)
        if membership is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have the required access to this organization.",
            )
        return membership

    return dependency
