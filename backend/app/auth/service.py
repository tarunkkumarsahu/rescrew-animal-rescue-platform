from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.auth.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from app.core.config import get_settings
from app.models.identity import Session, User


_DUMMY_PASSWORD_HASH = hash_password("rescrew-dummy-password-not-for-login")


class AuthError(Exception):
    """Expected authentication failure with a safe HTTP status and message."""

    def __init__(self, status_code: int, message: str) -> None:
        self.status_code = status_code
        self.message = message
        super().__init__(message)


def _utc(value: datetime) -> datetime:
    """Normalize SQLite's naive test datetimes to UTC."""
    return value.replace(tzinfo=UTC) if value.tzinfo is None else value


async def _issue_session(
    db: AsyncSession,
    user: User,
    user_agent: str | None,
    family_id: UUID | None = None,
) -> dict:
    settings = get_settings()
    refresh_token = create_refresh_token()
    session = Session(
        family_id=family_id or uuid4(),
        user_id=user.id,
        refresh_token_hash=hash_refresh_token(refresh_token),
        expires_at=datetime.now(UTC) + timedelta(days=settings.refresh_token_days),
        user_agent=user_agent[:255] if user_agent else None,
    )
    db.add(session)
    await db.flush()
    access_token, expires_in = create_access_token(user.id, session.id, settings)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "access_token_expires_in": expires_in,
        "user": user,
        "_session": session,
    }


async def register_citizen(
    db: AsyncSession,
    email: str,
    display_name: str,
    password: str,
    user_agent: str | None,
) -> dict:
    normalized_email = email.strip().casefold()
    existing = await db.scalar(select(User.id).where(User.email == normalized_email))
    if existing is not None:
        raise AuthError(409, "An account with this email already exists.")

    password_hash = await run_in_threadpool(hash_password, password)
    user = User(
        email=normalized_email,
        display_name=display_name.strip(),
        password_hash=password_hash,
        account_status="active",
        is_platform_admin=False,
    )
    db.add(user)
    try:
        await db.flush()
        tokens = await _issue_session(db, user, user_agent)
        await db.commit()
        await db.refresh(user)
        return tokens
    except IntegrityError as exc:
        await db.rollback()
        raise AuthError(409, "An account with this email already exists.") from exc


async def login_user(
    db: AsyncSession,
    email: str,
    password: str,
    user_agent: str | None,
) -> dict:
    normalized_email = email.strip().casefold()
    user = await db.scalar(select(User).where(User.email == normalized_email))
    if user is None:
        await run_in_threadpool(verify_password, password, _DUMMY_PASSWORD_HASH)
        raise AuthError(401, "Invalid email or password.")
    verified = await run_in_threadpool(verify_password, password, user.password_hash)
    if not verified:
        raise AuthError(401, "Invalid email or password.")
    if user.account_status != "active":
        raise AuthError(403, "This account is not currently active.")

    tokens = await _issue_session(db, user, user_agent)
    await db.commit()
    await db.refresh(user)
    return tokens


async def rotate_refresh_token(db: AsyncSession, raw_token: str, user_agent: str | None) -> dict:
    token_hash = hash_refresh_token(raw_token)
    session = await db.scalar(
        select(Session).where(Session.refresh_token_hash == token_hash).with_for_update()
    )
    if session is None:
        raise AuthError(401, "Invalid or expired refresh token.")

    now = datetime.now(UTC)
    if session.revoked_at is not None:
        if session.revoked_reason == "rotated":
            await db.execute(
                update(Session)
                .where(Session.family_id == session.family_id, Session.revoked_at.is_(None))
                .values(revoked_at=now, revoked_reason="refresh_reuse")
            )
            await db.commit()
        raise AuthError(401, "Invalid or expired refresh token.")

    if _utc(session.expires_at) <= now:
        session.revoked_at = now
        session.revoked_reason = "expired"
        await db.commit()
        raise AuthError(401, "Invalid or expired refresh token.")

    user = await db.get(User, session.user_id)
    if user is None or user.account_status != "active":
        session.revoked_at = now
        session.revoked_reason = "account_inactive"
        await db.commit()
        raise AuthError(401, "Invalid or expired refresh token.")

    session.revoked_at = now
    session.revoked_reason = "rotated"
    session.last_used_at = now
    tokens = await _issue_session(db, user, user_agent, family_id=session.family_id)
    session.replaced_by_session_id = tokens["_session"].id
    await db.commit()
    await db.refresh(user)
    return tokens


async def revoke_session(db: AsyncSession, session: Session, reason: str = "logout") -> None:
    if session.revoked_at is None:
        session.revoked_at = datetime.now(UTC)
        session.revoked_reason = reason
        await db.commit()


async def revoke_user_session(
    db: AsyncSession,
    user_id: UUID,
    session_id: UUID,
) -> bool:
    session = await db.scalar(
        select(Session).where(Session.id == session_id, Session.user_id == user_id)
    )
    if session is None:
        return False
    await revoke_session(db, session, "user_revoked")
    return True


async def list_active_sessions(db: AsyncSession, user_id: UUID) -> list[Session]:
    now = datetime.now(UTC)
    result = await db.scalars(
        select(Session)
        .where(
            Session.user_id == user_id,
            Session.revoked_at.is_(None),
            Session.expires_at > now,
        )
        .order_by(Session.created_at.desc())
    )
    return list(result.all())
