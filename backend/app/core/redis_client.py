from redis.asyncio import Redis, from_url

from app.core.config import get_settings


settings = get_settings()

redis_client: Redis = from_url(
    settings.redis_url,
    decode_responses=True,
    socket_connect_timeout=5,
    health_check_interval=30,
)


async def ping_redis() -> None:
    """Raise an exception if Redis does not respond to PING."""
    await redis_client.ping()


async def close_redis() -> None:
    """Close the Redis connection pool during application shutdown."""
    await redis_client.aclose()
