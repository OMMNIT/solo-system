from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.workout import Workout


class WorkoutRepository:

    @staticmethod
    def create(
        db: Session,
        user_id: int,
        name: str,
        description: str | None,
        workout_date,
        duration_minutes: int | None,
    ) -> Workout:

        workout = Workout(
            user_id=user_id,
            name=name,
            description=description,
            workout_date=workout_date,
            duration_minutes=duration_minutes,
            completed=False,
        )

        db.add(workout)
        db.commit()
        db.refresh(workout)

        return workout

    @staticmethod
    def get_by_id(
        db: Session,
        workout_id: int,
        user_id: int,
    ) -> Workout | None:

        result = db.execute(
            select(Workout).where(
                Workout.id == workout_id,
                Workout.user_id == user_id,
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    def get_all(
        db: Session,
        user_id: int,
    ) -> list[Workout]:

        result = db.execute(
            select(Workout)
            .where(Workout.user_id == user_id)
            .order_by(Workout.workout_date.desc())
        )

        return list(result.scalars().all())

    @staticmethod
    def update(
        db: Session,
        workout: Workout,
        **updates,
    ) -> Workout:

        for field, value in updates.items():
            if value is not None:
                setattr(workout, field, value)

        db.commit()
        db.refresh(workout)

        return workout

    @staticmethod
    def delete(
        db: Session,
        workout: Workout,
    ) -> None:

        db.delete(workout)
        db.commit()