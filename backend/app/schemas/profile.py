from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ============================================================
# PROFILE RESPONSE
# ============================================================

class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    avatar: str
    character_title: str


# ============================================================
# PROFILE UPDATE REQUEST
# ============================================================

class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=100,
    )

    avatar: str = Field(
        min_length=1,
        max_length=20,
    )

    character_title: str = Field(
        min_length=1,
        max_length=100,
    )