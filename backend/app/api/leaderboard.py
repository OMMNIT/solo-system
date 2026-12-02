from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.leaderboard import LeaderboardResponse
from app.services.leaderboard_service import get_leaderboard


router = APIRouter(
    prefix="/leaderboard",
    tags=["Leaderboard"],
)


@router.get(
    "",
    response_model=LeaderboardResponse,
)
def leaderboard(
    period: Literal[
        "all",
        "weekly",
        "monthly",
    ] = Query(
        default="all",
        description=(
            "Leaderboard period: "
            "all, weekly, or monthly"
        ),
    ),

    limit: int = Query(
        default=50,
        ge=1,
        le=100,
    ),

    offset: int = Query(
        default=0,
        ge=0,
    ),

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    ),
):
    """
    Get the global Solo System leaderboard.

    Periods:

    all
        Current overall XP.

    weekly
        Workout XP earned during the
        current week.

    monthly
        Workout XP earned during the
        current month.

    Ranking:

    XP → Level → Streak → User ID
    """

    entries = get_leaderboard(
        db=db,
        limit=limit,
        offset=offset,
        period=period,
    )

    return {
        "entries": entries,
        "limit": limit,
        "offset": offset,
        "period": period,
    }