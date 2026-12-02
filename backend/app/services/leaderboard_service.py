from datetime import datetime, timedelta, timezone
from typing import Literal

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.progress import UserProgress, WorkoutReward


LeaderboardPeriod = Literal["all", "weekly", "monthly"]


# ============================================================
# DATE HELPERS
# ============================================================


def _start_of_week(now: datetime) -> datetime:
    """
    Monday 00:00 UTC of the current week.
    """
    current_date = now.date()

    monday = current_date - timedelta(
        days=current_date.weekday()
    )

    return datetime(
        monday.year,
        monday.month,
        monday.day,
        tzinfo=timezone.utc,
    )


def _start_of_month(now: datetime) -> datetime:
    """
    First day of the current month at 00:00 UTC.
    """
    return datetime(
        now.year,
        now.month,
        1,
        tzinfo=timezone.utc,
    )


def _period_boundaries(
    period: LeaderboardPeriod,
) -> tuple[datetime, datetime | None]:
    """
    Return current period start and previous period start.

    all:
        start = None
        previous = None

    weekly:
        current week
        previous week

    monthly:
        current month
        previous month
    """

    now = datetime.now(timezone.utc)

    if period == "weekly":
        current_start = _start_of_week(now)

        previous_start = current_start - timedelta(
            days=7
        )

        return current_start, previous_start

    if period == "monthly":
        current_start = _start_of_month(now)

        if current_start.month == 1:
            previous_start = datetime(
                current_start.year - 1,
                12,
                1,
                tzinfo=timezone.utc,
            )
        else:
            previous_start = datetime(
                current_start.year,
                current_start.month - 1,
                1,
                tzinfo=timezone.utc,
            )

        return current_start, previous_start

    return None, None


# ============================================================
# PERIOD XP
# ============================================================


def _get_period_xp(
    db: Session,
    start: datetime,
    end: datetime | None = None,
):
    """
    Get workout XP earned by each user during a period.

    WorkoutReward is currently the historical XP source
    available in the database.
    """

    query = (
        db.query(
            WorkoutReward.user_id,
            func.coalesce(
                func.sum(WorkoutReward.xp_earned),
                0,
            ).label("period_xp"),
        )
        .filter(
            WorkoutReward.created_at >= start
        )
    )

    if end is not None:
        query = query.filter(
            WorkoutReward.created_at < end
        )

    return {
        row.user_id: int(row.period_xp or 0)
        for row in query.group_by(
            WorkoutReward.user_id
        ).all()
    }


# ============================================================
# LEADERBOARD
# ============================================================


def get_leaderboard(
    db: Session,
    limit: int = 50,
    offset: int = 0,
    period: LeaderboardPeriod = "all",
):
    """
    Get the Solo System leaderboard.

    Periods:

    all
        Ranking uses current UserProgress XP.

    weekly
        Ranking uses workout XP earned during the
        current Monday-Sunday UTC week.

    monthly
        Ranking uses workout XP earned during the
        current calendar month.

    Ranking:

        XP
        ↓
        Level
        ↓
        Streak
        ↓
        User ID
    """

    # ========================================================
    # ALL-TIME
    # ========================================================

    if period == "all":

        rows = (
            db.query(
                User,
                UserProgress,
            )
            .outerjoin(
                UserProgress,
                UserProgress.user_id == User.id,
            )
            .order_by(
                func.coalesce(
                    UserProgress.xp,
                    0,
                ).desc(),

                func.coalesce(
                    UserProgress.level,
                    1,
                ).desc(),

                func.coalesce(
                    UserProgress.streak,
                    0,
                ).desc(),

                User.id.asc(),
            )
            .offset(offset)
            .limit(limit)
            .all()
        )

        # ----------------------------------------------------
        # Need rank numbers including offset
        # ----------------------------------------------------

        total_rows = (
            db.query(User.id)
            .count()
        )

        entries = []

        for index, (user, progress) in enumerate(
            rows,
            start=offset + 1,
        ):

            xp = (
                progress.xp
                if progress
                else 0
            )

            level = (
                progress.level
                if progress
                else 1
            )

            streak = (
                progress.streak
                if progress
                else 0
            )

            entries.append(
                {
                    "rank": index,
                    "user_id": user.id,
                    "full_name": user.full_name,
                    "xp": xp,
                    "level": level,
                    "streak": streak,
                    "account_tier": user.account_tier,
                    "rank_change": None,
                    "period_xp": xp,
                }
            )

        return entries

    # ========================================================
    # WEEKLY / MONTHLY
    # ========================================================

    current_start, previous_start = _period_boundaries(
        period
    )

    now = datetime.now(timezone.utc)

    # Current period XP
    current_xp = _get_period_xp(
        db=db,
        start=current_start,
        end=now,
    )

    # --------------------------------------------------------
    # Previous period
    # --------------------------------------------------------

    if period == "weekly":

        previous_end = current_start

    else:
        previous_end = current_start

    previous_xp = _get_period_xp(
        db=db,
        start=previous_start,
        end=previous_end,
    )

    # ========================================================
    # GET USERS
    # ========================================================

    rows = (
        db.query(
            User,
            UserProgress,
        )
        .outerjoin(
            UserProgress,
            UserProgress.user_id == User.id,
        )
        .all()
    )

    # ========================================================
    # BUILD CURRENT PERIOD RANKING
    # ========================================================

    ranking_rows = []

    for user, progress in rows:

        level = (
            progress.level
            if progress
            else 1
        )

        streak = (
            progress.streak
            if progress
            else 0
        )

        period_xp = current_xp.get(
            user.id,
            0,
        )

        ranking_rows.append(
            {
                "user": user,
                "progress": progress,
                "xp": period_xp,
                "period_xp": period_xp,
                "level": level,
                "streak": streak,
            }
        )

    ranking_rows.sort(
        key=lambda item: (
            -item["xp"],
            -item["level"],
            -item["streak"],
            item["user"].id,
        )
    )

    # ========================================================
    # PREVIOUS PERIOD RANKING
    # ========================================================

    previous_ranking = []

    for user, progress in rows:

        previous_period_xp = previous_xp.get(
            user.id,
            0,
        )

        level = (
            progress.level
            if progress
            else 1
        )

        streak = (
            progress.streak
            if progress
            else 0
        )

        previous_ranking.append(
            {
                "user_id": user.id,
                "xp": previous_period_xp,
                "level": level,
                "streak": streak,
            }
        )

    previous_ranking.sort(
        key=lambda item: (
            -item["xp"],
            -item["level"],
            -item["streak"],
            item["user_id"],
        )
    )

    previous_rank_map = {
        item["user_id"]: index
        for index, item in enumerate(
            previous_ranking,
            start=1,
        )
    }

    # ========================================================
    # PAGINATION
    # ========================================================

    selected_rows = ranking_rows[
        offset : offset + limit
    ]

    # ========================================================
    # RESPONSE
    # ========================================================

    entries = []

    for index, item in enumerate(
        selected_rows,
        start=offset + 1,
    ):

        user = item["user"]
        progress = item["progress"]

        previous_rank = previous_rank_map.get(
            user.id
        )

        # ----------------------------------------------------
        # Rank movement
        #
        # Previous rank 5
        # Current rank 2
        # => +3
        #
        # Previous rank 2
        # Current rank 5
        # => -3
        # ----------------------------------------------------

        if previous_rank is None:
            rank_change = None

        else:
            rank_change = (
                previous_rank - index
            )

        entries.append(
            {
                "rank": index,
                "user_id": user.id,
                "full_name": user.full_name,

                # For weekly/monthly this is period XP.
                "xp": item["xp"],

                "level": (
                    progress.level
                    if progress
                    else 1
                ),

                "streak": (
                    progress.streak
                    if progress
                    else 0
                ),

                "account_tier": user.account_tier,

                "rank_change": rank_change,

                "period_xp": item["period_xp"],
            }
        )

    return entries