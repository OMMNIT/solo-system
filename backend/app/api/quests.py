from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.repositories.quest import QuestRepository
from app.schemas.quest import (
    QuestCreate,
    QuestResponse,
    UserQuestResponse,
    QuestCompleteResponse,
)
from app.services.quest_service import (
    start_quest,
    complete_quest,
)


router = APIRouter(
    prefix="/quests",
    tags=["Quests"],
)


# ============================================================
# List Available Quests
# ============================================================

@router.get(
    "",
    response_model=list[QuestResponse],
)
def list_quests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List all available system preset quests
    and user-created custom quests.
    """

    return QuestRepository.get_all_available(
        db=db,
        user_id=current_user.id,
    )


# ============================================================
# Create Custom Quest
# ============================================================

@router.post(
    "",
    response_model=QuestResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_custom_quest(
    quest_data: QuestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create a custom quest for the authenticated user.

    NOTE:
    The 21-day XP budget / SYSTEM 2x system will be
    implemented separately after the original Quest system
    is fully restored and verified.
    """

    return QuestRepository.create(
        db=db,
        title=quest_data.title,
        description=quest_data.description,
        quest_type=quest_data.quest_type,
        xp_reward=quest_data.xp_reward,
        required_duration_minutes=quest_data.required_duration_minutes,
        creator_id=current_user.id,
        is_preset=False,
    )


# ============================================================
# Active User Quests
# ============================================================

@router.get(
    "/active",
    response_model=list[UserQuestResponse],
)
def get_active_user_quests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get all currently active (in-progress)
    quests for the authenticated user.
    """

    return QuestRepository.get_active_user_quests(
        db=db,
        user_id=current_user.id,
    )


# ============================================================
# Quest History
# ============================================================

@router.get(
    "/history",
    response_model=list[UserQuestResponse],
)
def get_user_quest_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get quest completion history for the
    authenticated user.
    """

    return QuestRepository.get_user_quest_history(
        db=db,
        user_id=current_user.id,
    )


# ============================================================
# Get Single Quest
# ============================================================

@router.get(
    "/{quest_id}",
    response_model=QuestResponse,
)
def get_quest(
    quest_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get details for a specific quest.
    """

    quest = QuestRepository.get_by_id(
        db,
        quest_id,
    )

    if quest is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quest not found.",
        )

    return quest


# ============================================================
# Start Quest
# ============================================================

@router.post(
    "/{quest_id}/start",
    response_model=UserQuestResponse,
    status_code=status.HTTP_201_CREATED,
)
def start_user_quest(
    quest_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Start a quest and record the server timestamp.
    """

    return start_quest(
        db=db,
        user_id=current_user.id,
        quest_id=quest_id,
    )


# ============================================================
# Complete Quest
# ============================================================

@router.post(
    "/user-quests/{user_quest_id}/complete",
    response_model=QuestCompleteResponse,
)
def complete_user_quest(
    user_quest_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Complete a quest with server-enforced
    timing validation and XP reward.
    """

    return complete_quest(
        db=db,
        user_id=current_user.id,
        user_quest_id=user_quest_id,
    )