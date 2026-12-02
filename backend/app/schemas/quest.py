from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class QuestCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=150)
    description: str | None = None
    quest_type: str = Field(default="custom", pattern="^(daily|timed|custom)$")
    xp_reward: int = Field(default=50, ge=1, le=10000)
    required_duration_minutes: int = Field(default=0, ge=0, le=1440)


class QuestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    creator_id: int | None
    title: str
    description: str | None
    quest_type: str
    xp_reward: int
    required_duration_minutes: int
    is_preset: bool
    is_premium: bool
    created_at: datetime


class UserQuestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    quest_id: int
    status: str
    started_at: datetime | None
    completed_at: datetime | None
    created_at: datetime
    quest: QuestResponse


class QuestCompleteResponse(BaseModel):
    message: str
    xp_earned: int
    user_quest: UserQuestResponse
    total_xp: int
    level: int
