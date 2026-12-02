from datetime import datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo
import math

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.habit import Habit, HabitCompletion, UserHabit
from app.models.progress import UserProgress
from app.models.user import User
from app.services.progress_service import recalculate_progress


# ============================================================
# HABIT SYSTEM CONSTANTS
# ============================================================

FREE_HABIT_LIMIT = 3
SYSTEM_HABIT_LIMIT = 8

FREE_COMMITMENT_DAYS = 21
SYSTEM_COMMITMENT_DAYS = 7

# Application timezone
# Used for daily habit completion dates.
INDIA_TIMEZONE = ZoneInfo("Asia/Kolkata")


# ============================================================
# Account Tier Helpers
# ============================================================

def is_system_user(user: User) -> bool:
    """
    Return True when the user has access to The System.

    The subscription/payment system will eventually control
    account_tier. For now we simply read the stored value.
    """

    return user.account_tier.lower() == "system"


def get_habit_limit(user: User) -> int:
    """
    Return the maximum number of active habits allowed.
    """

    if is_system_user(user):
        return SYSTEM_HABIT_LIMIT

    return FREE_HABIT_LIMIT


def get_commitment_days(user: User) -> int:
    """
    Return the commitment period for a newly created habit.
    """

    if is_system_user(user):
        return SYSTEM_COMMITMENT_DAYS

    return FREE_COMMITMENT_DAYS


# ============================================================
# Date / Time Helpers
# ============================================================

def utc_now() -> datetime:
    """
    Return the current timezone-aware UTC datetime.
    """

    return datetime.now(timezone.utc)


def local_now() -> datetime:
    """
    Return the current datetime in the application's local timezone.

    The application currently uses India Standard Time (IST).
    """

    return datetime.now(INDIA_TIMEZONE)


def normalize_datetime(value: datetime) -> datetime:
    """
    Ensure a datetime is timezone-aware.

    PostgreSQL may return a naive datetime depending on the
    database configuration.
    """

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value


def parse_time(value: str) -> time:
    """
    Convert HH:MM into a Python time object.
    """

    try:
        hour, minute = value.split(":")

        return time(
            hour=int(hour),
            minute=int(minute),
        )

    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid time format. Use HH:MM.",
        )


# ============================================================
# Get User Habit
# ============================================================

def get_user_habit(
    db: Session,
    user_id: int,
    user_habit_id: int,
) -> UserHabit | None:

    return db.scalar(
        select(UserHabit).where(
            UserHabit.id == user_habit_id,
            UserHabit.user_id == user_id,
        )
    )


# ============================================================
# Count Active Habits
# ============================================================

def count_active_habits(
    db: Session,
    user_id: int,
) -> int:

    count = db.scalar(
        select(func.count(UserHabit.id)).where(
            UserHabit.user_id == user_id,
            UserHabit.status == "active",
        )
    )

    return int(count or 0)


# ============================================================
# Create Habit
# ============================================================

def create_habit(
    db: Session,
    user: User,
    title: str,
    description: str | None,
    category: str,
    habit_type: str,
    required_duration_minutes: int,
    allowed_start_time: str | None,
    allowed_end_time: str | None,
) -> UserHabit:

    # --------------------------------------------------------
    # Validate habit type
    # --------------------------------------------------------

    allowed_types = {
        "daily",
        "timed",
        "scheduled",
    }

    if habit_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Invalid habit type. "
                "Use daily, timed, or scheduled."
            ),
        )

    # --------------------------------------------------------
    # Validate scheduled times
    # --------------------------------------------------------

    if habit_type == "scheduled":

        if not allowed_start_time or not allowed_end_time:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Scheduled habits require both "
                    "allowed start and end times."
                ),
            )

        start_time = parse_time(allowed_start_time)
        end_time = parse_time(allowed_end_time)

        if start_time >= end_time:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Habit start time must be earlier "
                    "than the end time."
                ),
            )

    # --------------------------------------------------------
    # Validate timed habit
    # --------------------------------------------------------

    if habit_type == "timed":

        if required_duration_minutes <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Timed habits must have a required "
                    "duration greater than zero."
                ),
            )

    # --------------------------------------------------------
    # Validate scheduled duration
    # --------------------------------------------------------

    if habit_type == "scheduled":

        if required_duration_minutes <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Scheduled habits must have a required "
                    "duration greater than zero."
                ),
            )

    # --------------------------------------------------------
    # Daily habits don't require a duration.
    # --------------------------------------------------------

    if habit_type == "daily":
        required_duration_minutes = 0

    # --------------------------------------------------------
    # Active habit limit
    # --------------------------------------------------------

    current_active_count = count_active_habits(
        db=db,
        user_id=user.id,
    )

    habit_limit = get_habit_limit(user)

    if current_active_count >= habit_limit:

        if is_system_user(user):
            limit_message = (
                "The System allows a maximum of "
                f"{SYSTEM_HABIT_LIMIT} active habits."
            )

        else:
            limit_message = (
                "Free users can have a maximum of "
                f"{FREE_HABIT_LIMIT} active habits. "
                "Upgrade to The System for more."
            )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=limit_message,
        )

    # --------------------------------------------------------
    # Calculate XP
    # --------------------------------------------------------

    # Users do NOT choose their own XP.
    # This prevents abuse of the progression system.

    xp_reward = calculate_habit_xp(
        habit_type=habit_type,
        required_duration_minutes=required_duration_minutes,
    )

    # --------------------------------------------------------
    # Commitment
    # --------------------------------------------------------

    now = utc_now()

    commitment_days = get_commitment_days(user)

    commitment_ends_at = (
        now + timedelta(days=commitment_days)
    )

    # --------------------------------------------------------
    # Create Habit Definition
    # --------------------------------------------------------

    habit = Habit(
        creator_id=user.id,
        title=title.strip(),
        description=description,
        category=category.strip(),
        habit_type=habit_type,
        xp_reward=xp_reward,
        required_duration_minutes=required_duration_minutes,
        allowed_start_time=allowed_start_time,
        allowed_end_time=allowed_end_time,
        is_preset=False,
        is_premium=False,
        is_active=True,
    )

    db.add(habit)

    # We need the generated habit ID before creating
    # the UserHabit relationship.
    db.flush()

    # --------------------------------------------------------
    # Create UserHabit
    # --------------------------------------------------------

    user_habit = UserHabit(
        user_id=user.id,
        habit_id=habit.id,
        status="active",
        commitment_started_at=now,
        commitment_ends_at=commitment_ends_at,
        current_streak=0,
        longest_streak=0,
        last_completed_date=None,
        total_completions=0,
    )

    db.add(user_habit)

    db.commit()

    db.refresh(user_habit)

    return user_habit


# ============================================================
# XP Calculation
# ============================================================

def calculate_habit_xp(
    habit_type: str,
    required_duration_minutes: int,
) -> int:
    """
    Calculate XP server-side.

    Users cannot submit their own XP value.
    """

    # --------------------------------------------------------
    # Daily habit
    # --------------------------------------------------------

    if habit_type == "daily":
        return 20

    # --------------------------------------------------------
    # Timed / Scheduled habits
    # --------------------------------------------------------

    if required_duration_minutes <= 15:
        return 15

    if required_duration_minutes <= 30:
        return 25

    if required_duration_minutes <= 45:
        return 35

    if required_duration_minutes <= 60:
        return 45

    if required_duration_minutes <= 90:
        return 60

    if required_duration_minutes <= 120:
        return 75

    return 100


# ============================================================
# Start Habit
# ============================================================

def start_habit(
    db: Session,
    user_id: int,
    user_habit_id: int,
) -> UserHabit:

    user_habit = get_user_habit(
        db=db,
        user_id=user_id,
        user_habit_id=user_habit_id,
    )

    if user_habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found.",
        )

    if user_habit.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This habit is not active.",
        )

    habit = user_habit.habit

    if habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit definition not found.",
        )

    now = utc_now()

    # --------------------------------------------------------
    # Scheduled time validation
    # --------------------------------------------------------

    if habit.habit_type == "scheduled":

        if (
            not habit.allowed_start_time
            or not habit.allowed_end_time
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Scheduled habit has invalid time settings.",
            )

        start_time = parse_time(
            habit.allowed_start_time
        )

        end_time = parse_time(
            habit.allowed_end_time
        )

        current_time = local_now().time().replace(
            second=0,
            microsecond=0,
        )

        if not (
            start_time
            <= current_time
            <= end_time
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "This habit can only be started "
                    f"between {habit.allowed_start_time} "
                    f"and {habit.allowed_end_time}."
                ),
            )

    # --------------------------------------------------------
    # We don't store a separate active timer.
    #
    # Completion receives started_at from the client only
    # as informational data. Server time remains authoritative.
    # --------------------------------------------------------

    return user_habit


# ============================================================
# Complete Habit
# ============================================================

def complete_habit(
    db: Session,
    user_id: int,
    user_habit_id: int,
    duration_minutes: int,
    started_at: datetime | None,
) -> dict:

    user_habit = get_user_habit(
        db=db,
        user_id=user_id,
        user_habit_id=user_habit_id,
    )

    if user_habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found.",
        )

    if user_habit.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This habit is not active.",
        )

    habit = user_habit.habit

    if habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit definition not found.",
        )

    # --------------------------------------------------------
    # Server time
    # --------------------------------------------------------

    now = utc_now()

    # IMPORTANT:
    # Daily completion must use India local date,
    # not the UTC date.
    #
    # This prevents a mismatch around midnight where
    # UTC may still be on the previous day while India
    # has already moved to the next day.

    india_now = now.astimezone(INDIA_TIMEZONE)

    # --------------------------------------------------------
    # Completion date
    # --------------------------------------------------------

    completion_date = india_now.date()

    # --------------------------------------------------------
    # Prevent duplicate completion
    # --------------------------------------------------------

    existing_completion = db.scalar(
        select(HabitCompletion).where(
            HabitCompletion.user_habit_id
            == user_habit.id,
            HabitCompletion.completion_date
            == completion_date,
        )
    )

    if existing_completion is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "This habit has already been "
                "completed today."
            ),
        )

    # --------------------------------------------------------
    # Timed habit validation
    # --------------------------------------------------------

    if habit.habit_type in {
        "timed",
        "scheduled",
    }:

        if (
            duration_minutes
            < habit.required_duration_minutes
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Habit duration requirement not met. "
                    f"You need at least "
                    f"{habit.required_duration_minutes} "
                    "minutes."
                ),
            )

    # --------------------------------------------------------
    # Scheduled habit validation
    # --------------------------------------------------------

    if habit.habit_type == "scheduled":

        if (
            not habit.allowed_start_time
            or not habit.allowed_end_time
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Scheduled habit has invalid time settings.",
            )

        start_time = parse_time(
            habit.allowed_start_time
        )

        end_time = parse_time(
            habit.allowed_end_time
        )

        current_time = india_now.time().replace(
            second=0,
            microsecond=0,
        )

        if not (
            start_time
            <= current_time
            <= end_time
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "This habit must be completed "
                    f"between {habit.allowed_start_time} "
                    f"and {habit.allowed_end_time}."
                ),
            )

    # --------------------------------------------------------
    # Server-side timestamp normalization
    # --------------------------------------------------------

    normalized_started_at = None

    if started_at is not None:

        normalized_started_at = normalize_datetime(
            started_at
        )

        # Prevent a future timestamp from being submitted.
        if normalized_started_at > now:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Start time cannot be in the future.",
            )

    # --------------------------------------------------------
    # Calculate streak
    # --------------------------------------------------------

    previous_completion = db.scalar(
        select(HabitCompletion)
        .where(
            HabitCompletion.user_habit_id
            == user_habit.id,
            HabitCompletion.completion_date
            < completion_date,
        )
        .order_by(
            HabitCompletion.completion_date.desc()
        )
    )

    if previous_completion is not None:

        days_since_previous = (
            completion_date
            - previous_completion.completion_date
        ).days

        if days_since_previous == 1:

            new_streak = (
                user_habit.current_streak + 1
            )

        elif days_since_previous == 0:

            new_streak = user_habit.current_streak

        else:

            new_streak = 1

    else:

        new_streak = 1

    # --------------------------------------------------------
    # Update streak information
    # --------------------------------------------------------

    user_habit.current_streak = new_streak

    user_habit.longest_streak = max(
        user_habit.longest_streak,
        new_streak,
    )

    user_habit.last_completed_date = completion_date

    user_habit.total_completions += 1

    # --------------------------------------------------------
    # Create completion record
    # --------------------------------------------------------

    completion = HabitCompletion(
        user_id=user_id,
        user_habit_id=user_habit.id,
        completion_date=completion_date,
        started_at=normalized_started_at,
        completed_at=now,
        duration_minutes=duration_minutes,
        xp_earned=habit.xp_reward,
    )

    db.add(completion)

    db.commit()

    db.refresh(completion)
    db.refresh(user_habit)

    # --------------------------------------------------------
    # Recalculate global XP / Level
    # --------------------------------------------------------

    updated_progress = recalculate_progress(
        db=db,
        user_id=user_id,
    )

    # --------------------------------------------------------
    # Return result
    # --------------------------------------------------------

    return {
        "message": (
            f"Habit completed! "
            f"Earned +{habit.xp_reward} XP."
        ),
        "xp_earned": habit.xp_reward,
        "habit_completion": {
            "id": completion.id,
            "user_id": completion.user_id,
            "user_habit_id": completion.user_habit_id,
            "completion_date": completion.completion_date,
            "started_at": completion.started_at,
            "completed_at": completion.completed_at,
            "duration_minutes": completion.duration_minutes,
            "xp_earned": completion.xp_earned,
        },
        "current_streak": user_habit.current_streak,
        "longest_streak": user_habit.longest_streak,
        "total_completions": user_habit.total_completions,
        "total_xp": updated_progress.xp,
        "level": updated_progress.level,
    }


# ============================================================
# Update Habit
# ============================================================

def update_habit(
    db: Session,
    user: User,
    user_habit_id: int,
    title: str | None = None,
    description: str | None = None,
    category: str | None = None,
    required_duration_minutes: int | None = None,
    allowed_start_time: str | None = None,
    allowed_end_time: str | None = None,
) -> UserHabit:

    user_habit = get_user_habit(
        db=db,
        user_id=user.id,
        user_habit_id=user_habit_id,
    )

    if user_habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found.",
        )

    # --------------------------------------------------------
    # Commitment lock
    # --------------------------------------------------------

    now = utc_now()

    commitment_ends_at = normalize_datetime(
        user_habit.commitment_ends_at
    )

    if now < commitment_ends_at:

        remaining_seconds = (
            commitment_ends_at - now
        ).total_seconds()

        remaining_days = math.ceil(
            remaining_seconds / 86400
        )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "This habit is currently locked by your "
                "commitment period. "
                f"You can change it in approximately "
                f"{remaining_days} day(s)."
            ),
        )

    habit = user_habit.habit

    if habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit definition not found.",
        )

    # --------------------------------------------------------
    # Update allowed fields
    # --------------------------------------------------------

    if title is not None:
        habit.title = title.strip()

    if description is not None:
        habit.description = description

    if category is not None:
        habit.category = category.strip()

    if required_duration_minutes is not None:
        habit.required_duration_minutes = (
            required_duration_minutes
        )

    if allowed_start_time is not None:
        parse_time(allowed_start_time)
        habit.allowed_start_time = allowed_start_time

    if allowed_end_time is not None:
        parse_time(allowed_end_time)
        habit.allowed_end_time = allowed_end_time

    # --------------------------------------------------------
    # Recalculate XP after duration changes
    # --------------------------------------------------------

    habit.xp_reward = calculate_habit_xp(
        habit_type=habit.habit_type,
        required_duration_minutes=(
            habit.required_duration_minutes
        ),
    )

    db.commit()
    db.refresh(user_habit)

    return user_habit


# ============================================================
# Pause Habit
# ============================================================

def pause_habit(
    db: Session,
    user_id: int,
    user_habit_id: int,
) -> UserHabit:

    user_habit = get_user_habit(
        db=db,
        user_id=user_id,
        user_habit_id=user_habit_id,
    )

    if user_habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found.",
        )

    if user_habit.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active habits can be paused.",
        )

    user_habit.status = "paused"

    db.commit()
    db.refresh(user_habit)

    return user_habit


# ============================================================
# Resume Habit
# ============================================================

def resume_habit(
    db: Session,
    user_id: int,
    user_habit_id: int,
) -> UserHabit:

    user_habit = get_user_habit(
        db=db,
        user_id=user_id,
        user_habit_id=user_habit_id,
    )

    if user_habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found.",
        )

    if user_habit.status != "paused":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only paused habits can be resumed.",
        )

    user_habit.status = "active"

    db.commit()
    db.refresh(user_habit)

    return user_habit


# ============================================================
# Abandon Habit
# ============================================================

def abandon_habit(
    db: Session,
    user_id: int,
    user_habit_id: int,
) -> UserHabit:

    user_habit = get_user_habit(
        db=db,
        user_id=user_id,
        user_habit_id=user_habit_id,
    )

    if user_habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found.",
        )

    user_habit.status = "abandoned"

    db.commit()
    db.refresh(user_habit)

    return user_habit


# ============================================================
# Get Active Habits
# ============================================================

def get_active_habits(
    db: Session,
    user_id: int,
) -> list[UserHabit]:

    return list(
        db.scalars(
            select(UserHabit)
            .where(
                UserHabit.user_id == user_id,
                UserHabit.status == "active",
            )
            .order_by(
                UserHabit.created_at.asc()
            )
        ).all()
    )


# ============================================================
# Get Habit History
# ============================================================

def get_habit_history(
    db: Session,
    user_id: int,
    user_habit_id: int,
) -> list[HabitCompletion]:

    user_habit = get_user_habit(
        db=db,
        user_id=user_id,
        user_habit_id=user_habit_id,
    )

    if user_habit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found.",
        )

    return list(
        db.scalars(
            select(HabitCompletion)
            .where(
                HabitCompletion.user_id == user_id,
                HabitCompletion.user_habit_id
                == user_habit_id,
            )
            .order_by(
                HabitCompletion.completion_date.desc()
            )
        ).all()
    )