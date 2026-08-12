from datetime import datetime, timezone

from sqlalchemy import DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    # ========================================================
    # Basic User Information
    # ========================================================

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    full_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )

    hashed_password: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    # ========================================================
    # Account Tier
    # ========================================================
    #
    # FREE
    #   Maximum 3 active habits
    #   21-day habit commitment
    #
    # SYSTEM
    #   Maximum 8 active habits
    #   7-day habit commitment
    #
    # This is intentionally stored as a String instead of a
    # database ENUM so that we can expand the subscription
    # system later without recreating the database type.
    #

    account_tier: Mapped[str] = mapped_column(
        String(20),
        default="free",
        nullable=False,
        index=True,
    )

    # ========================================================
    # Created At
    # ========================================================

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )