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


# --------------------------------------------------
# Create Workout
# --------------------------------------------------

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


# --------------------------------------------------
# Get All Workouts
# --------------------------------------------------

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


# --------------------------------------------------
# Get Single Workout
# --------------------------------------------------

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


# --------------------------------------------------
# Update Workout
# --------------------------------------------------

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
    # --------------------------------------------------
    # Find workout
    # --------------------------------------------------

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

    # --------------------------------------------------
    # Remember previous completion state
    # --------------------------------------------------

    was_completed = workout.completed

    # --------------------------------------------------
    # Get requested updates
    # --------------------------------------------------

    updates = workout_data.model_dump(
        exclude_unset=True
    )

    # --------------------------------------------------
    # Update workout
    # --------------------------------------------------

    workout = WorkoutRepository.update(
        db=db,
        workout=workout,
        **updates,
    )

    # --------------------------------------------------
    # COMPLETED: false → true
    # --------------------------------------------------
    #
    # Award XP only when the workout is actually
    # completed for the first time.
    #
    # WorkoutReward prevents duplicate XP.
    # --------------------------------------------------

    if (
        not was_completed
        and workout.completed
    ):
        award_workout_xp(
            db=db,
            user_id=current_user.id,
            workout=workout,
        )

    # --------------------------------------------------
    # COMPLETED: true → false
    # --------------------------------------------------
    #
    # Remove the XP reward if the user marks the
    # workout as incomplete again.
    # --------------------------------------------------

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


# --------------------------------------------------
# Delete Workout
# --------------------------------------------------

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

    # --------------------------------------------------
    # If the workout was completed, remove its XP
    # before deleting it.
    # --------------------------------------------------

    if workout.completed:
        remove_workout_xp(
            db=db,
            user_id=current_user.id,
            workout_id=workout.id,
        )

    # --------------------------------------------------
    # Delete workout
    # --------------------------------------------------

    WorkoutRepository.delete(
        db=db,
        workout=workout,
    )

    return None