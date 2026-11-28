from functools import lru_cache
from typing import Literal

from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


_DEFAULT_JWT_SECRET = (
    "local-development-only-change-this-secret-before-deploying-123456"
)


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_prefix="RESCREW_",
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "rescrew-api"
    app_version: str = "0.1.0"
    app_env: Literal["development", "test", "staging", "production"] = "development"
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"] = "INFO"
    database_url: str = (
        "postgresql+asyncpg://rescrew:change_this_local_dev_password"
        "@127.0.0.1:5432/rescrew"
    )
    redis_url: str = "redis://127.0.0.1:6379/0"
    jwt_secret_key: SecretStr = SecretStr(_DEFAULT_JWT_SECRET)
    jwt_algorithm: Literal["HS256"] = "HS256"
    jwt_issuer: str = "rescrew-api"
    jwt_audience: str = "rescrew-clients"
    access_token_minutes: int = 15
    refresh_token_days: int = 30

    @model_validator(mode="after")
    def validate_security_settings(self) -> "Settings":
        secret = self.jwt_secret_key.get_secret_value()
        if len(secret) < 32:
            raise ValueError("RESCREW_JWT_SECRET_KEY must contain at least 32 characters.")
        if self.app_env in {"staging", "production"} and secret == _DEFAULT_JWT_SECRET:
            raise ValueError("Set a unique RESCREW_JWT_SECRET_KEY outside local development.")
        if self.access_token_minutes < 1 or self.refresh_token_days < 1:
            raise ValueError("Token lifetimes must be positive.")
        return self


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
