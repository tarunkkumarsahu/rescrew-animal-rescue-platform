import asyncio
import getpass

from sqlalchemy import select

from app.auth.security import hash_password
from app.core.database import SessionFactory
from app.models.identity import User


async def main() -> None:
    """Create or promote one platform administrator from an interactive terminal."""
    email = input("Platform admin email: ").strip().casefold()
    display_name = input("Display name: ").strip()
    password = getpass.getpass("Password (minimum 12 characters): ")

    if len(password) < 12:
        raise SystemExit("Password must contain at least 12 characters.")
    if not email or "@" not in email or not display_name:
        raise SystemExit("A valid email and display name are required.")

    async with SessionFactory() as db:
        user = await db.scalar(select(User).where(User.email == email))
        if user is None:
            user = User(
                email=email,
                display_name=display_name,
                password_hash=hash_password(password),
                account_status="active",
                is_platform_admin=True,
            )
            db.add(user)
        else:
            user.is_platform_admin = True
            user.account_status = "active"
            user.password_hash = hash_password(password)
        await db.commit()

    print(f"Platform administrator is ready: {email}")


if __name__ == "__main__":
    asyncio.run(main())
