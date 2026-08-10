from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class WorkoutCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)

    description: str | None = None

    workout_date: date

    duration_minutes: int | None = Field(
        default=None,
        ge=1,
        le=1440,
    )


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


class WorkoutResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    description: str | None
    workout_date: date
    duration_minutes: int | None
    completed: bool
    created_at: datetime