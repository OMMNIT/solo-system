from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.progress import UserProgress, WorkoutReward


class ProgressRepository:

    # --------------------------------------------------
    # Get user progress
    # --------------------------------------------------

    @staticmethod
    def get_by_user_id(
        db: Session,
        user_id: int,
    ) -> UserProgress | None:

        return db.scalar(
            select(UserProgress).where(
                UserProgress.user_id == user_id
            )
        )

    # --------------------------------------------------
    # Create user progress
    # --------------------------------------------------

    @staticmethod
    def create(
        db: Session,
        user_id: int,
    ) -> UserProgress:

        progress = UserProgress(
            user_id=user_id,
            xp=0,
            level=1,
            streak=0,
            last_workout_date=None,
        )

        db.add(progress)
        db.commit()
        db.refresh(progress)

        return progress

    # --------------------------------------------------
    # Get or create progress
    # --------------------------------------------------

    @staticmethod
    def get_or_create(
        db: Session,
        user_id: int,
    ) -> UserProgress:

        progress = ProgressRepository.get_by_user_id(
            db=db,
            user_id=user_id,
        )

        if progress is not None:
            return progress

        return ProgressRepository.create(
            db=db,
            user_id=user_id,
        )

    # --------------------------------------------------
    # Get workout reward
    # --------------------------------------------------

    @staticmethod
    def get_workout_reward(
        db: Session,
        user_id: int,
        workout_id: int,
    ) -> WorkoutReward | None:

        return db.scalar(
            select(WorkoutReward).where(
                WorkoutReward.user_id == user_id,
                WorkoutReward.workout_id == workout_id,
            )
        )

    # --------------------------------------------------
    # Create workout reward
    # --------------------------------------------------

    @staticmethod
    def create_workout_reward(
        db: Session,
        user_id: int,
        workout_id: int,
        xp_earned: int,
    ) -> WorkoutReward:

        reward = WorkoutReward(
            user_id=user_id,
            workout_id=workout_id,
            xp_earned=xp_earned,
        )

        db.add(reward)

        return reward

    # --------------------------------------------------
    # Delete workout reward
    # --------------------------------------------------

    @staticmethod
    def delete_workout_reward(
        db: Session,
        reward: WorkoutReward,
    ) -> None:

        db.delete(reward)