from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


# ============================================================
# Create Workout
# ============================================================

class WorkoutCreate(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=100,
    )

    description: str | None = None

    workout_date: date

    duration_minutes: int | None = Field(
        default=None,
        ge=1,
        le=1440,
    )


# ============================================================
# Update Workout
# ============================================================

class WorkoutUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )

    description: str | None = None

    workout_date: date | None = None

    duration_minutes: int | None = Field(
        default=None,
        ge=1,
        le=1440,
    )

    completed: bool | None = None


# ============================================================
# Workout Response
# ============================================================

class WorkoutResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True
    )

    id: int

    user_id: int

    name: str

    description: str | None

    workout_date: date

    duration_minutes: int | None

    completed: bool

    started_at: datetime | None

    created_at: datetime