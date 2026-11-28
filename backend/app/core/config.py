from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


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
    jwt_secret_key: SecretStr = SecretStr(
        "local-development-only-change-this-secret-before-deploying-123456"
    )
    jwt_algorithm: Literal["HS256"] = "HS256"
    jwt_issuer: str = "rescrew-api"
    jwt_audience: str = "rescrew-clients"
    access_token_minutes: int = 15
    refresh_token_days: int = 30


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
