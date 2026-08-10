from datetime import date

from pydantic import BaseModel


class ProgressResponse(BaseModel):
    user_id: int
    xp: int
    level: int
    streak: int
    last_workout_date: date | None

    class Config:
        from_attributes = True