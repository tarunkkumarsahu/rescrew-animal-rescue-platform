import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from uuid import UUID

import jwt
from pwdlib import PasswordHash

from app.core.config import Settings, get_settings


_password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    """Return a modern Argon2 password hash."""
    return _password_hash.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    """Verify a password without exposing hash details to callers."""
    try:
        return _password_hash.verify(password, password_hash)
    except Exception:
        return False


def create_refresh_token() -> str:
    """Generate a high-entropy opaque refresh token."""
    return secrets.token_urlsafe(48)


def hash_refresh_token(token: str) -> str:
    """Hash a refresh token before it is persisted."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_access_token(
    user_id: UUID,
    session_id: UUID,
    settings: Settings | None = None,
) -> tuple[str, int]:
    """Create a short-lived signed access token tied to a revocable session."""
    active_settings = settings or get_settings()
    now = datetime.now(UTC)
    expires_at = now + timedelta(minutes=active_settings.access_token_minutes)
    payload = {
        "sub": str(user_id),
        "sid": str(session_id),
        "type": "access",
        "iat": now,
        "exp": expires_at,
        "iss": active_settings.jwt_issuer,
        "aud": active_settings.jwt_audience,
    }
    token = jwt.encode(
        payload,
        active_settings.jwt_secret_key.get_secret_value(),
        algorithm=active_settings.jwt_algorithm,
    )
    return token, active_settings.access_token_minutes * 60


def decode_access_token(token: str) -> dict:
    """Validate signature, issuer, audience, expiry, and token type."""
    settings = get_settings()
    payload = jwt.decode(
        token,
        settings.jwt_secret_key.get_secret_value(),
        algorithms=[settings.jwt_algorithm],
        issuer=settings.jwt_issuer,
        audience=settings.jwt_audience,
        options={"require": ["exp", "iat", "sub", "sid", "type"]},
    )
    if payload.get("type") != "access":
        raise jwt.InvalidTokenError("Wrong token type")
    return payload
