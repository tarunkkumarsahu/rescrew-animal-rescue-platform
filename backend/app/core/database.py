from collections.abc import AsyncIterator

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import get_settings


settings = get_settings()

engine = create_async_engine(
    settings.database_url,
    pool_pre_ping=True,
    connect_args={"timeout": 5},
)

SessionFactory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    """Base class for SQLAlchemy ORM models."""


async def get_db_session() -> AsyncIterator[AsyncSession]:
    """Yield a database session and always close it after the request."""
    async with SessionFactory() as session:
        yield session


async def ping_database() -> None:
    """Raise an exception if PostgreSQL cannot execute a simple query."""
    async with engine.connect() as connection:
        await connection.execute(text("SELECT 1"))


async def dispose_database() -> None:
    """Dispose of the connection pool during application shutdown."""
    await engine.dispose()
