from datetime import date, datetime

from pydantic import BaseModel, Field


# ============================================================
# HABIT CREATION
# ============================================================

class HabitCreateRequest(BaseModel):
    """
    Data required when a user creates a new habit.

    Important:
    - XP is NOT supplied by the user.
    - Commitment duration is NOT supplied by the user.
    - Free/Premium limits are NOT supplied by the user.

    Those values will be controlled by the backend.
    """

    title: str = Field(
        min_length=2,
        max_length=150,
    )

    description: str | None = Field(
        default=None,
        max_length=1000,
    )

    category: str = Field(
        default="general",
        min_length=2,
        max_length=50,
    )

    habit_type: str = Field(
        default="daily",
        max_length=30,
    )

    required_duration_minutes: int = Field(
        default=0,
        ge=0,
        le=1440,
    )

    allowed_start_time: str | None = Field(
        default=None,
        pattern=r"^(?:[01]\d|2[0-3]):[0-5]\d$",
    )

    allowed_end_time: str | None = Field(
        default=None,
        pattern=r"^(?:[01]\d|2[0-3]):[0-5]\d$",
    )


# ============================================================
# HABIT UPDATE
# ============================================================

class HabitUpdateRequest(BaseModel):
    """
    Used only for fields that are allowed to change.

    Whether the habit can actually be changed will be
    decided by the backend commitment rules.
    """

    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    description: str | None = Field(
        default=None,
        max_length=1000,
    )

    category: str | None = Field(
        default=None,
        min_length=2,
        max_length=50,
    )

    required_duration_minutes: int | None = Field(
        default=None,
        ge=0,
        le=1440,
    )

    allowed_start_time: str | None = Field(
        default=None,
        pattern=r"^(?:[01]\d|2[0-3]):[0-5]\d$",
    )

    allowed_end_time: str | None = Field(
        default=None,
        pattern=r"^(?:[01]\d|2[0-3]):[0-5]\d$",
    )


# ============================================================
# HABIT RESPONSE
# ============================================================

class HabitResponse(BaseModel):
    id: int
    title: str
    description: str | None
    category: str
    habit_type: str

    xp_reward: int
    required_duration_minutes: int

    allowed_start_time: str | None
    allowed_end_time: str | None

    is_preset: bool
    is_premium: bool
    is_active: bool

    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================
# USER HABIT RESPONSE
# ============================================================

class UserHabitResponse(BaseModel):
    id: int

    user_id: int
    habit_id: int

    status: str

    commitment_started_at: datetime
    commitment_ends_at: datetime

    current_streak: int
    longest_streak: int

    last_completed_date: date | None
    total_completions: int

    created_at: datetime
    updated_at: datetime

    habit: HabitResponse

    class Config:
        from_attributes = True


# ============================================================
# HABIT COMPLETION
# ============================================================

class HabitCompleteRequest(BaseModel):
    """
    Data submitted when the user completes a habit.

    duration_minutes is important for timed habits.

    The backend will verify:
    - habit is active
    - commitment is valid
    - habit hasn't already been completed today
    - required duration is satisfied
    - scheduled time requirements are satisfied
    """

    duration_minutes: int = Field(
        default=0,
        ge=0,
        le=1440,
    )

    started_at: datetime | None = None


# ============================================================
# HABIT COMPLETION RESPONSE
# ============================================================

class HabitCompletionResponse(BaseModel):
    id: int

    user_id: int
    user_habit_id: int

    completion_date: date

    started_at: datetime | None
    completed_at: datetime

    duration_minutes: int
    xp_earned: int

    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================
# HABIT SUMMARY
# ============================================================

class HabitSummaryResponse(BaseModel):
    """
    Used by the dashboard/frontend to display
    the user's overall habit information.
    """

    total_habits: int
    active_habits: int
    completed_today: int

    current_best_streak: int
    total_completions: int

    class Config:
        from_attributes = True