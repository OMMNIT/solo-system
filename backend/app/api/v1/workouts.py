from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.repositories.workout import WorkoutRepository
from app.schemas.workout import (
    WorkoutCreate,
    WorkoutResponse,
    WorkoutUpdate,
)
from app.services.progress_service import (
    award_workout_xp,
    remove_workout_xp,
)

router = APIRouter(
    prefix="/workouts",
    tags=["Workouts"],
)


# ============================================================
# Create Workout
# ============================================================

@router.post(
    "",
    response_model=WorkoutResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_workout(
    workout_data: WorkoutCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workout = WorkoutRepository.create(
        db=db,
        user_id=current_user.id,
        name=workout_data.name,
        description=workout_data.description,
        workout_date=workout_data.workout_date,
        duration_minutes=workout_data.duration_minutes,
    )

    return workout


# ============================================================
# Get All Workouts
# ============================================================

@router.get(
    "",
    response_model=list[WorkoutResponse],
)
def get_workouts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return WorkoutRepository.get_all(
        db=db,
        user_id=current_user.id,
    )


# ============================================================
# Get Single Workout
# ============================================================

@router.get(
    "/{workout_id}",
    response_model=WorkoutResponse,
)
def get_workout(
    workout_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workout = WorkoutRepository.get_by_id(
        db=db,
        workout_id=workout_id,
        user_id=current_user.id,
    )

    if workout is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout not found.",
        )

    return workout


# ============================================================
# Start Workout
# ============================================================

@router.post(
    "/{workout_id}/start",
    response_model=WorkoutResponse,
)
def start_workout(
    workout_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Start a workout using the server's UTC timestamp.

    This timestamp is authoritative for completion timing.
    The frontend timer cannot be used to bypass this.
    """

    workout = WorkoutRepository.get_by_id(
        db=db,
        workout_id=workout_id,
        user_id=current_user.id,
    )

    if workout is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout not found.",
        )

    if workout.completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Workout is already completed.",
        )

    # If already started, don't reset the timer.
    if workout.started_at is not None:
        return workout

    workout.started_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(workout)

    return workout


# ============================================================
# Update Workout
# ============================================================

@router.patch(
    "/{workout_id}",
    response_model=WorkoutResponse,
)
def update_workout(
    workout_id: int,
    workout_data: WorkoutUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workout = WorkoutRepository.get_by_id(
        db=db,
        workout_id=workout_id,
        user_id=current_user.id,
    )

    if workout is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout not found.",
        )

    was_completed = workout.completed

    updates = workout_data.model_dump(
        exclude_unset=True
    )

    requested_completion = updates.get("completed")

    # ========================================================
    # SERVER-SIDE TIMER ENFORCEMENT
    # ========================================================

    if requested_completion is True and not was_completed:

        # ----------------------------------------------------
        # Workout must have been started
        # ----------------------------------------------------

        if workout.started_at is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Workout must be started before it can be completed."
                ),
            )

        # ----------------------------------------------------
        # Check required duration
        # ----------------------------------------------------

        if workout.duration_minutes is not None:

            now = datetime.now(timezone.utc)

            started_at = workout.started_at

            # Handle databases returning a naive datetime
            # despite timezone=True.
            if started_at.tzinfo is None:
                started_at = started_at.replace(
                    tzinfo=timezone.utc
                )

            elapsed_seconds = (
                now - started_at
            ).total_seconds()

            required_seconds = (
                workout.duration_minutes * 60
            )

            if elapsed_seconds < required_seconds:

                remaining_seconds = max(
                    0,
                    int(
                        required_seconds
                        - elapsed_seconds
                    ),
                )

                remaining_minutes = (
                    remaining_seconds // 60
                )

                remaining_seconds_display = (
                    remaining_seconds % 60
                )

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "Workout duration has not been completed. "
                        f"Time remaining: "
                        f"{remaining_minutes}m "
                        f"{remaining_seconds_display}s."
                    ),
                )

    # ========================================================
    # Update workout
    # ========================================================

    workout = WorkoutRepository.update(
        db=db,
        workout=workout,
        **updates,
    )

    # ========================================================
    # COMPLETED: false → true
    # ========================================================

    if (
        not was_completed
        and workout.completed
    ):
        award_workout_xp(
            db=db,
            user_id=current_user.id,
            workout=workout,
        )

    # ========================================================
    # COMPLETED: true → false
    # ========================================================

    elif (
        was_completed
        and not workout.completed
    ):
        remove_workout_xp(
            db=db,
            user_id=current_user.id,
            workout_id=workout.id,
        )

    return workout


# ============================================================
# Delete Workout
# ============================================================

@router.delete(
    "/{workout_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_workout(
    workout_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workout = WorkoutRepository.get_by_id(
        db=db,
        workout_id=workout_id,
        user_id=current_user.id,
    )

    if workout is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout not found.",
        )

    # --------------------------------------------------------
    # Remove XP if completed
    # --------------------------------------------------------

    if workout.completed:
        remove_workout_xp(
            db=db,
            user_id=current_user.id,
            workout_id=workout.id,
        )

    # --------------------------------------------------------
    # Delete workout
    # --------------------------------------------------------

    WorkoutRepository.delete(
        db=db,
        workout=workout,
    )

    return None