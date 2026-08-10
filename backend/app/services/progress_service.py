from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.progress import UserProgress, WorkoutReward
from app.models.workout import Workout


# ============================================================
# Get or create user progress
# ============================================================

def get_or_create_progress(
    db: Session,
    user_id: int,
) -> UserProgress:

    progress = db.scalar(
        select(UserProgress).where(
            UserProgress.user_id == user_id
        )
    )

    if progress is None:
        progress = UserProgress(
            user_id=user_id,
            xp=0,
            level=1,
            streak=0,
            last_workout_date=None,
        )

        db.add(progress)
        db.flush()

    return progress


# ============================================================
# Calculate level from XP
# ============================================================

def calculate_level(xp: int) -> int:
    """
    Current RPG progression:

    0 - 99 XP       → Level 1
    100 - 199 XP    → Level 2
    200 - 299 XP    → Level 3
    etc.

    We can make this more sophisticated later.
    """

    return (xp // 100) + 1


# ============================================================
# Calculate streak
# ============================================================

def calculate_streak(
    db: Session,
    user_id: int,
) -> tuple[int, date | None]:

    completed_workouts = list(
        db.scalars(
            select(Workout)
            .where(
                Workout.user_id == user_id,
                Workout.completed.is_(True),
            )
            .order_by(
                Workout.workout_date.desc()
            )
        ).all()
    )

    if not completed_workouts:
        return 0, None

    # Remove duplicate dates.
    #
    # Example:
    # 2026-08-10
    # 2026-08-10
    # 2026-08-09
    #
    # becomes:
    # 2026-08-10
    # 2026-08-09

    workout_dates = sorted(
        {
            workout.workout_date
            for workout in completed_workouts
        },
        reverse=True,
    )

    if not workout_dates:
        return 0, None

    latest_date = workout_dates[0]

    streak = 1

    for i in range(1, len(workout_dates)):

        previous_date = workout_dates[i - 1]
        current_date = workout_dates[i]

        if previous_date - current_date == timedelta(days=1):
            streak += 1
        else:
            break

    return streak, latest_date


# ============================================================
# Recalculate complete progress
# ============================================================

def recalculate_progress(
    db: Session,
    user_id: int,
) -> UserProgress:

    progress = get_or_create_progress(
        db=db,
        user_id=user_id,
    )

    # --------------------------------------------------------
    # Calculate XP from rewards
    # --------------------------------------------------------

    total_xp = db.scalar(
        select(
            WorkoutReward.xp_earned
        )
        .where(
            WorkoutReward.user_id == user_id
        )
    )

    # The above returns only one value if used directly,
    # so calculate the actual sum below.

    rewards = list(
        db.scalars(
            select(WorkoutReward).where(
                WorkoutReward.user_id == user_id
            )
        ).all()
    )

    total_xp = sum(
        reward.xp_earned
        for reward in rewards
    )

    # --------------------------------------------------------
    # Calculate level
    # --------------------------------------------------------

    progress.xp = total_xp
    progress.level = calculate_level(total_xp)

    # --------------------------------------------------------
    # Calculate streak
    # --------------------------------------------------------

    streak, last_workout_date = calculate_streak(
        db=db,
        user_id=user_id,
    )

    progress.streak = streak
    progress.last_workout_date = last_workout_date

    db.commit()
    db.refresh(progress)

    return progress


# ============================================================
# Award XP for completing a workout
# ============================================================

def award_workout_xp(
    db: Session,
    user_id: int,
    workout: Workout,
) -> UserProgress:

    # --------------------------------------------------------
    # Check whether this workout already gave XP
    # --------------------------------------------------------

    existing_reward = db.scalar(
        select(WorkoutReward).where(
            WorkoutReward.user_id == user_id,
            WorkoutReward.workout_id == workout.id,
        )
    )

    # --------------------------------------------------------
    # Already rewarded
    # --------------------------------------------------------

    if existing_reward is not None:
        return recalculate_progress(
            db=db,
            user_id=user_id,
        )

    # --------------------------------------------------------
    # Create reward
    # --------------------------------------------------------

    reward = WorkoutReward(
        user_id=user_id,
        workout_id=workout.id,
        xp_earned=50,
    )

    db.add(reward)
    db.commit()

    # --------------------------------------------------------
    # Recalculate user's progression
    # --------------------------------------------------------

    return recalculate_progress(
        db=db,
        user_id=user_id,
    )


# ============================================================
# Remove XP for an uncompleted workout
# ============================================================

def remove_workout_xp(
    db: Session,
    user_id: int,
    workout_id: int,
) -> UserProgress:

    # --------------------------------------------------------
    # Find reward
    # --------------------------------------------------------

    reward = db.scalar(
        select(WorkoutReward).where(
            WorkoutReward.user_id == user_id,
            WorkoutReward.workout_id == workout_id,
        )
    )

    # --------------------------------------------------------
    # No reward exists
    # --------------------------------------------------------

    if reward is not None:
        db.delete(reward)
        db.commit()

    # --------------------------------------------------------
    # Recalculate XP, level and streak
    # --------------------------------------------------------

    return recalculate_progress(
        db=db,
        user_id=user_id,
    )