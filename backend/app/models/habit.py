from datetime import date, datetime, timezone

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


# ============================================================
# HABIT
# ============================================================

class Habit(Base):
    __tablename__ = "habits"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    # Owner of the habit.
    # Nullable so that we can support future system/preset habits.
    creator_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    title: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    category: Mapped[str] = mapped_column(
        String(50),
        default="general",
        nullable=False,
    )

    # daily:
    #   Complete the habit during the day.
    #
    # timed:
    #   User must spend the required duration.
    #
    # scheduled:
    #   Habit has a specific allowed time window.
    habit_type: Mapped[str] = mapped_column(
        String(30),
        default="daily",
        nullable=False,
    )

    # XP awarded for one successful completion.
    xp_reward: Mapped[int] = mapped_column(
        Integer,
        default=20,
        nullable=False,
    )

    # Required active duration for timed/scheduled habits.
    # 0 means no duration requirement.
    required_duration_minutes: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    # Allowed start/end time for scheduled habits.
    #
    # Stored as strings for now so we don't introduce
    # database-specific time handling.
    #
    # Example:
    # "19:00"
    # "22:00"
    allowed_start_time: Mapped[str | None] = mapped_column(
        String(5),
        nullable=True,
    )

    allowed_end_time: Mapped[str | None] = mapped_column(
        String(5),
        nullable=True,
    )

    # Whether this is a system/preset habit.
    is_preset: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # Whether this habit belongs to The System / premium content.
    is_premium: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # Whether users can currently use this habit.
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user_habits: Mapped[list["UserHabit"]] = relationship(
        "UserHabit",
        back_populates="habit",
        cascade="all, delete-orphan",
    )


# ============================================================
# USER HABIT
# ============================================================

class UserHabit(Base):
    __tablename__ = "user_habits"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    habit_id: Mapped[int] = mapped_column(
        ForeignKey("habits.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Habit lifecycle:
    #
    # active
    # paused
    # completed
    # abandoned
    status: Mapped[str] = mapped_column(
        String(30),
        default="active",
        nullable=False,
    )

    # --------------------------------------------------------
    # Commitment period
    # --------------------------------------------------------

    # When the user's commitment started.
    commitment_started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # The date/time after which the habit can be changed.
    #
    # Free user:
    #   +21 days
    #
    # The System:
    #   +7 days
    commitment_ends_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    # --------------------------------------------------------
    # Progress
    # --------------------------------------------------------

    current_streak: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    longest_streak: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    last_completed_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    total_completions: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    habit: Mapped["Habit"] = relationship(
        "Habit",
        back_populates="user_habits",
        lazy="joined",
    )

    completions: Mapped[list["HabitCompletion"]] = relationship(
        "HabitCompletion",
        back_populates="user_habit",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "habit_id",
            name="uq_user_habit",
        ),
    )


# ============================================================
# HABIT COMPLETION
# ============================================================

class HabitCompletion(Base):
    __tablename__ = "habit_completions"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    user_habit_id: Mapped[int] = mapped_column(
        ForeignKey("user_habits.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Date on which the habit was completed.
    completion_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True,
    )

    # Actual start time for timed/scheduled habits.
    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Actual completion time.
    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Actual duration spent on the habit.
    duration_minutes: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    # XP actually awarded for this completion.
    xp_earned: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user_habit: Mapped["UserHabit"] = relationship(
        "UserHabit",
        back_populates="completions",
        lazy="joined",
    )

    __table_args__ = (
        # A habit can only be completed once per calendar day.
        UniqueConstraint(
            "user_habit_id",
            "completion_date",
            name="uq_user_habit_completion_date",
        ),
    )