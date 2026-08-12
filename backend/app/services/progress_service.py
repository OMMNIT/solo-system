from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.progress import UserProgress, WorkoutReward
from app.models.quest import Quest, UserQuest, QuestReward
from app.models.workout import Workout
from app.models.habit import HabitCompletion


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
    """

    return (xp // 100) + 1


# ============================================================
# Calculate workout streak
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
    # Calculate XP from Workout rewards
    # --------------------------------------------------------

    workout_rewards = list(
        db.scalars(
            select(WorkoutReward).where(
                WorkoutReward.user_id == user_id
            )
        ).all()
    )

    total_workout_xp = sum(
        reward.xp_earned
        for reward in workout_rewards
    )

    # --------------------------------------------------------
    # Calculate XP from Quest rewards
    # --------------------------------------------------------

    quest_rewards = list(
        db.scalars(
            select(QuestReward).where(
                QuestReward.user_id == user_id
            )
        ).all()
    )

    total_quest_xp = sum(
        reward.xp_earned
        for reward in quest_rewards
    )

    # --------------------------------------------------------
    # Calculate XP from Habit completions
    # --------------------------------------------------------

    habit_completions = list(
        db.scalars(
            select(HabitCompletion).where(
                HabitCompletion.user_id == user_id
            )
        ).all()
    )

    total_habit_xp = sum(
        completion.xp_earned
        for completion in habit_completions
    )

    # --------------------------------------------------------
    # Total XP
    # --------------------------------------------------------

    total_xp = (
        total_workout_xp
        + total_quest_xp
        + total_habit_xp
    )

    progress.xp = total_xp

    # --------------------------------------------------------
    # Calculate level
    # --------------------------------------------------------

    progress.level = calculate_level(total_xp)

    # --------------------------------------------------------
    # Calculate workout streak
    #
    # IMPORTANT:
    # We are intentionally keeping the existing workout
    # streak behavior unchanged for now.
    #
    # Later we can build a separate "overall activity streak"
    # combining workouts, quests and habits.
    # --------------------------------------------------------

    streak, last_workout_date = calculate_streak(
        db=db,
        user_id=user_id,
    )

    progress.streak = streak
    progress.last_workout_date = last_workout_date

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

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

    existing_reward = db.scalar(
        select(WorkoutReward).where(
            WorkoutReward.user_id == user_id,
            WorkoutReward.workout_id == workout.id,
        )
    )

    if existing_reward is not None:
        return recalculate_progress(
            db=db,
            user_id=user_id,
        )

    reward = WorkoutReward(
        user_id=user_id,
        workout_id=workout.id,
        xp_earned=50,
    )

    db.add(reward)
    db.commit()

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

    reward = db.scalar(
        select(WorkoutReward).where(
            WorkoutReward.user_id == user_id,
            WorkoutReward.workout_id == workout_id,
        )
    )

    if reward is not None:
        db.delete(reward)
        db.commit()

    return recalculate_progress(
        db=db,
        user_id=user_id,
    )


# ============================================================
# Award XP for completing a quest
# ============================================================

def award_quest_xp(
    db: Session,
    user_id: int,
    user_quest: UserQuest,
    quest: Quest,
) -> UserProgress:

    existing_reward = db.scalar(
        select(QuestReward).where(
            QuestReward.user_id == user_id,
            QuestReward.user_quest_id == user_quest.id,
        )
    )

    if existing_reward is not None:
        return recalculate_progress(
            db=db,
            user_id=user_id,
        )

    reward = QuestReward(
        user_id=user_id,
        user_quest_id=user_quest.id,
        quest_id=quest.id,
        xp_earned=quest.xp_reward,
    )

    db.add(reward)

    try:
        db.commit()

    except Exception:
        db.rollback()

        return recalculate_progress(
            db=db,
            user_id=user_id,
        )

    return recalculate_progress(
        db=db,
        user_id=user_id,
    )