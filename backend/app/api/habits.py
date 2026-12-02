from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.habit import (
    HabitCompleteRequest,
    HabitCompletionResponse,
    HabitCreateRequest,
    HabitResponse,
    HabitUpdateRequest,
    HabitSummaryResponse,
    UserHabitResponse,
)
from app.services.habit_service import (
    abandon_habit,
    complete_habit,
    count_active_habits,
    create_habit,
    get_active_habits,
    get_habit_history,
    pause_habit,
    resume_habit,
    start_habit,
    update_habit,
)


router = APIRouter(
    prefix="/habits",
    tags=["Habits"],
)


# ============================================================
# GET ACTIVE HABITS
# ============================================================

@router.get(
    "",
    response_model=list[UserHabitResponse],
)
def list_active_habits(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return all currently active habits for the
    authenticated user.
    """

    return get_active_habits(
        db=db,
        user_id=current_user.id,
    )


# ============================================================
# CREATE HABIT
# ============================================================

@router.post(
    "",
    response_model=UserHabitResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user_habit(
    data: HabitCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create a new habit.

    The backend determines:
    - XP reward
    - Free/System habit limit
    - Commitment duration
    """

    return create_habit(
        db=db,
        user=current_user,
        title=data.title,
        description=data.description,
        category=data.category,
        habit_type=data.habit_type,
        required_duration_minutes=(
            data.required_duration_minutes
        ),
        allowed_start_time=data.allowed_start_time,
        allowed_end_time=data.allowed_end_time,
    )


# ============================================================
# START HABIT
# ============================================================

@router.post(
    "/{user_habit_id}/start",
    response_model=UserHabitResponse,
)
def start_user_habit(
    user_habit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Start a habit.

    Scheduled habits are validated against their
    allowed time window.
    """

    return start_habit(
        db=db,
        user_id=current_user.id,
        user_habit_id=user_habit_id,
    )


# ============================================================
# COMPLETE HABIT
# ============================================================

@router.post(
    "/{user_habit_id}/complete",
    response_model=dict,
)
def complete_user_habit(
    user_habit_id: int,
    data: HabitCompleteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Complete a habit.

    The backend validates:
    - habit ownership
    - active status
    - duplicate completion
    - required duration
    - scheduled time
    - XP
    - streak
    """

    return complete_habit(
        db=db,
        user_id=current_user.id,
        user_habit_id=user_habit_id,
        duration_minutes=data.duration_minutes,
        started_at=data.started_at,
    )


# ============================================================
# UPDATE HABIT
# ============================================================

@router.patch(
    "/{user_habit_id}",
    response_model=UserHabitResponse,
)
def update_user_habit(
    user_habit_id: int,
    data: HabitUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update a habit.

    The backend enforces the 21-day / 7-day
    commitment lock.
    """

    return update_habit(
        db=db,
        user=current_user,
        user_habit_id=user_habit_id,
        title=data.title,
        description=data.description,
        category=data.category,
        required_duration_minutes=(
            data.required_duration_minutes
        ),
        allowed_start_time=data.allowed_start_time,
        allowed_end_time=data.allowed_end_time,
    )


# ============================================================
# PAUSE HABIT
# ============================================================

@router.post(
    "/{user_habit_id}/pause",
    response_model=UserHabitResponse,
)
def pause_user_habit(
    user_habit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Temporarily pause a habit.
    """

    return pause_habit(
        db=db,
        user_id=current_user.id,
        user_habit_id=user_habit_id,
    )


# ============================================================
# RESUME HABIT
# ============================================================

@router.post(
    "/{user_habit_id}/resume",
    response_model=UserHabitResponse,
)
def resume_user_habit(
    user_habit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Resume a paused habit.
    """

    return resume_habit(
        db=db,
        user_id=current_user.id,
        user_habit_id=user_habit_id,
    )


# ============================================================
# ABANDON HABIT
# ============================================================

@router.post(
    "/{user_habit_id}/abandon",
    response_model=UserHabitResponse,
)
def abandon_user_habit(
    user_habit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Abandon a habit.

    This does not delete historical completion data.
    """

    return abandon_habit(
        db=db,
        user_id=current_user.id,
        user_habit_id=user_habit_id,
    )


# ============================================================
# HABIT HISTORY
# ============================================================

@router.get(
    "/{user_habit_id}/history",
    response_model=list[HabitCompletionResponse],
)
def get_user_habit_history(
    user_habit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return completion history for a specific habit.
    """

    return get_habit_history(
        db=db,
        user_id=current_user.id,
        user_habit_id=user_habit_id,
    )


# ============================================================
# HABIT SUMMARY
# ============================================================

@router.get(
    "/summary",
    response_model=HabitSummaryResponse,
)
def get_habit_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return basic habit statistics.

    This will later feed the Dashboard and
    The System analytics.
    """

    active_count = count_active_habits(
        db=db,
        user_id=current_user.id,
    )

    habits = get_active_habits(
        db=db,
        user_id=current_user.id,
    )

    total_completions = sum(
        habit.total_completions
        for habit in habits
    )

    current_best_streak = max(
        (
            habit.current_streak
            for habit in habits
        ),
        default=0,
    )

    from datetime import datetime, timezone

    today = datetime.now(timezone.utc).date()

    completed_today = sum(
        1
        for habit in habits
        if habit.last_completed_date == today
    )

    return HabitSummaryResponse(
        total_habits=active_count,
        active_habits=active_count,
        completed_today=completed_today,
        current_best_streak=current_best_streak,
        total_completions=total_completions,
    )