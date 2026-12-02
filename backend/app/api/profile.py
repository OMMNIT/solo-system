from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.profile import (
    ProfileResponse,
    ProfileUpdateRequest,
)


# ============================================================
# Router
# ============================================================

router = APIRouter(
    prefix="/profile",
    tags=["Profile"],
)


# ============================================================
# GET CURRENT PROFILE
# ============================================================

@router.get(
    "/me",
    response_model=ProfileResponse,
)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    """
    Return the profile of the currently authenticated user.
    """

    return current_user


# ============================================================
# UPDATE CURRENT PROFILE
# ============================================================

@router.put(
    "/me",
    response_model=ProfileResponse,
)
def update_my_profile(
    data: ProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update the character/profile information of the
    currently authenticated user.
    """

    current_user.full_name = data.full_name
    current_user.avatar = data.avatar
    current_user.character_title = data.character_title

    db.commit()
    db.refresh(current_user)

    return current_user