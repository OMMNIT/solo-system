from typing import Literal

from pydantic import BaseModel, ConfigDict


# ============================================================
# LEADERBOARD ENTRY
# ============================================================


class LeaderboardEntry(BaseModel):
    rank: int

    user_id: int

    full_name: str

    xp: int

    level: int

    streak: int

    account_tier: str

    # --------------------------------------------------------
    # Competitive information
    # --------------------------------------------------------

    # Positive:
    #   Player moved UP
    #
    # Negative:
    #   Player moved DOWN
    #
    # Zero:
    #   No movement
    #
    # None:
    #   No previous ranking available
    #

    rank_change: int | None = None

    # XP earned during selected period.
    #
    # For "all":
    # this equals current total XP.
    #
    # For weekly/monthly:
    # this equals XP earned during
    # that period.

    period_xp: int = 0

    model_config = ConfigDict(
        from_attributes=True
    )


# ============================================================
# RESPONSE
# ============================================================


class LeaderboardResponse(BaseModel):

    entries: list[LeaderboardEntry]

    limit: int

    offset: int

    period: Literal[
        "all",
        "weekly",
        "monthly",
    ] = "all"