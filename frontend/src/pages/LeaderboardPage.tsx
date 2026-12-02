import React, { useEffect, useMemo, useState } from "react";
import { getLeaderboard } from "@/api/leaderboard";

type LeaderboardPeriod = "all" | "weekly" | "monthly";

interface LeaderboardEntry {
  rank: number;
  user_id: number;
  full_name: string;
  xp: number;
  level: number;
  streak: number;
  account_tier: string;
  rank_change?: number | null;
  period_xp?: number;
}

interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  limit?: number;
  offset?: number;
}

const PAGE_SIZE = 10;

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);

  const [period, setPeriod] =
    useState<LeaderboardPeriod>("all");

  const currentUser = useMemo(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, []);

  const currentUserId = currentUser?.id;

  // ============================================================
  // LOAD LEADERBOARD
  // ============================================================

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getLeaderboard(
        period,
        100,
        0
      );

      setEntries(response.entries || []);
    } catch (err: any) {
      console.error("Leaderboard error:", err);

      if (err?.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Unable to load leaderboard");
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // LOAD WHEN PERIOD CHANGES
  // ============================================================

  useEffect(() => {
    setPage(0);
    loadLeaderboard();
  }, [period]);

  // ============================================================
  // PAGINATION
  // ============================================================

  const totalPages = Math.max(
    1,
    Math.ceil(entries.length / PAGE_SIZE)
  );

  const visibleEntries = entries.slice(
    page * PAGE_SIZE,
    page * PAGE_SIZE + PAGE_SIZE
  );

  const topThree = entries.slice(0, 3);

  // ============================================================
  // HELPERS
  // ============================================================

  const getMedal = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";

    return `#${rank}`;
  };

  const isCurrentUser = (entry: LeaderboardEntry) =>
    Number(entry.user_id) === Number(currentUserId);

  const getPeriodLabel = () => {
    if (period === "weekly") return "Weekly";
    if (period === "monthly") return "Monthly";

    return "All Time";
  };

  const getRankChange = (
    rankChange?: number | null
  ) => {
    if (rankChange === undefined || rankChange === null) {
      return null;
    }

    if (rankChange > 0) {
      return {
        text: `↑ ${rankChange}`,
        className: "rank-up",
      };
    }

    if (rankChange < 0) {
      return {
        text: `↓ ${Math.abs(rankChange)}`,
        className: "rank-down",
      };
    }

    return {
      text: "—",
      className: "rank-same",
    };
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="leaderboard-page">

      <style>{`

        * {
          box-sizing: border-box;
        }

        /* ======================================================
           PAGE
        ====================================================== */

        .leaderboard-page {
          min-height: 100vh;

          background:
            radial-gradient(
              circle at 50% -10%,
              rgba(168, 55, 255, 0.13),
              transparent 38%
            ),
            #08040d;

          color: #ffffff;

          padding-bottom: 60px;

          font-family:
            Inter,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        /* ======================================================
           HEADER
        ====================================================== */

        .leaderboard-header {
          height: 84px;

          border-bottom:
            1px solid rgba(168, 82, 255, 0.18);

          background:
            rgba(10, 5, 16, 0.88);

          backdrop-filter: blur(14px);

          display: flex;
          align-items: center;
          justify-content: space-between;

          padding: 0 10%;

          position: sticky;
          top: 0;

          z-index: 20;
        }

        .brand {
          font-size: 25px;
          font-weight: 800;

          color: #c86cff;

          letter-spacing: -0.5px;
        }

        .header-actions {
          display: flex;
          gap: 14px;
          align-items: center;
        }

        .header-button {
          border:
            1px solid rgba(168, 55, 255, 0.38);

          background:
            rgba(35, 15, 48, 0.75);

          color: #d9a4ff;

          border-radius: 12px;

          padding: 11px 20px;

          font-size: 14px;
          font-weight: 600;

          cursor: pointer;

          transition: all 0.2s ease;
        }

        .header-button:hover {
          background:
            rgba(168, 55, 255, 0.15);

          border-color: #a83cff;

          transform: translateY(-1px);
        }

        .logout-button {
          background: transparent;
        }

        /* ======================================================
           CONTAINER
        ====================================================== */

        .leaderboard-container {
          width: min(1200px, 90%);

          margin: 0 auto;

          padding-top: 58px;
        }

        .page-label {
          color: #bd63ff;

          font-size: 14px;
          font-weight: 700;

          letter-spacing: 1.5px;

          text-transform: uppercase;

          margin-bottom: 12px;
        }

        .page-title {
          margin: 0;

          font-size:
            clamp(36px, 5vw, 52px);

          line-height: 1.05;

          font-weight: 850;

          letter-spacing: -1.5px;
        }

        .page-title-gradient {
          background:
            linear-gradient(
              90deg,
              #ffffff,
              #d66aff,
              #a938ff
            );

          -webkit-background-clip: text;
          background-clip: text;

          color: transparent;
        }

        .page-subtitle {
          margin: 16px 0 6px;

          color: #9e91b1;

          font-size: 16px;
        }

        .ranking-info {
          color: #766982;

          font-size: 13px;
        }

        /* ======================================================
           PERIOD SELECTOR
        ====================================================== */

        .period-selector {
          margin-top: 30px;

          display: inline-flex;

          padding: 5px;

          gap: 4px;

          border:
            1px solid rgba(164, 66, 255, 0.20);

          border-radius: 14px;

          background:
            rgba(20, 9, 28, 0.85);

          box-shadow:
            0 10px 35px rgba(0, 0, 0, 0.20);
        }

        .period-button {
          border: none;

          background: transparent;

          color: #8d7c9b;

          border-radius: 10px;

          padding: 10px 20px;

          font-size: 13px;
          font-weight: 700;

          cursor: pointer;

          transition:
            background 0.2s ease,
            color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .period-button:hover {
          color: #dca8ff;
        }

        .period-button.active {
          color: white;

          background:
            linear-gradient(
              135deg,
              rgba(168, 55, 255, 0.85),
              rgba(115, 36, 180, 0.75)
            );

          box-shadow:
            0 5px 20px
            rgba(168, 55, 255, 0.25);
        }

        /* ======================================================
           TOP THREE
        ====================================================== */

        .top-three {
          margin-top: 42px;

          display: grid;

          grid-template-columns:
            repeat(3, 1fr);

          gap: 20px;
        }

        .top-card {
          position: relative;

          overflow: hidden;

          min-height: 245px;

          border:
            1px solid rgba(164, 66, 255, 0.19);

          border-radius: 18px;

          background:
            linear-gradient(
              145deg,
              rgba(35, 16, 48, 0.95),
              rgba(16, 8, 23, 0.96)
            );

          padding: 28px 20px;

          text-align: center;

          box-shadow:
            0 18px 50px
            rgba(0, 0, 0, 0.25);

          transition:
            transform 0.2s ease,
            border-color 0.2s ease;
        }

        .top-card:hover {
          transform: translateY(-4px);

          border-color:
            rgba(180, 72, 255, 0.45);
        }

        .top-card.first {
          border-color:
            rgba(190, 75, 255, 0.45);

          background:
            radial-gradient(
              circle at 50% 0%,
              rgba(180, 45, 255, 0.18),
              transparent 55%
            ),
            linear-gradient(
              145deg,
              rgba(43, 17, 58, 0.98),
              rgba(17, 8, 25, 0.98)
            );
        }

        .medal {
          font-size: 42px;

          margin-bottom: 8px;
        }

        .top-rank {
          color: #8f7ca1;

          font-size: 12px;
          font-weight: 700;

          text-transform: uppercase;

          letter-spacing: 1px;
        }

        .top-name {
          margin-top: 8px;

          font-size: 21px;
          font-weight: 750;

          color: #ffffff;
        }

        .you-badge {
          display: inline-block;

          margin-top: 7px;

          color: #c25dff;

          font-size: 11px;
          font-weight: 800;

          letter-spacing: 1px;

          text-transform: uppercase;
        }

        .top-xp {
          margin-top: 16px;

          font-size: 26px;
          font-weight: 850;

          color: #c05cff;
        }

        .top-stats {
          margin-top: 8px;

          color: #8e809d;

          font-size: 13px;
        }

        /* ======================================================
           RANK CHANGE
        ====================================================== */

        .rank-change {
          margin-top: 12px;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          min-width: 55px;

          padding: 5px 9px;

          border-radius: 999px;

          font-size: 11px;

          font-weight: 800;
        }

        .rank-up {
          color: #72f2ae;

          background:
            rgba(50, 220, 130, 0.10);

          border:
            1px solid rgba(50, 220, 130, 0.20);
        }

        .rank-down {
          color: #ff7777;

          background:
            rgba(255, 70, 70, 0.10);

          border:
            1px solid rgba(255, 70, 70, 0.20);
        }

        .rank-same {
          color: #9d8ca9;

          background:
            rgba(255, 255, 255, 0.04);

          border:
            1px solid rgba(255, 255, 255, 0.07);
        }

        /* ======================================================
           TABLE
        ====================================================== */

        .table-wrapper {
          margin-top: 36px;

          overflow: hidden;

          border-radius: 18px;

          border:
            1px solid rgba(164, 66, 255, 0.18);

          background:
            rgba(15, 8, 21, 0.94);

          box-shadow:
            0 18px 60px
            rgba(0, 0, 0, 0.28);
        }

        .table-header {
          display: grid;

          grid-template-columns:
            90px
            minmax(200px, 1fr)
            140px
            120px
            120px
            120px;

          padding: 18px 24px;

          background:
            rgba(38, 15, 51, 0.6);

          border-bottom:
            1px solid rgba(164, 66, 255, 0.15);

          color: #806e90;

          font-size: 12px;
          font-weight: 800;

          text-transform: uppercase;

          letter-spacing: 1px;
        }

        .table-row {
          display: grid;

          grid-template-columns:
            90px
            minmax(200px, 1fr)
            140px
            120px
            120px
            120px;

          align-items: center;

          min-height: 82px;

          padding: 12px 24px;

          border-bottom:
            1px solid rgba(255, 255, 255, 0.045);

          transition:
            background 0.2s ease;
        }

        .table-row:last-child {
          border-bottom: none;
        }

        .table-row:hover {
          background:
            rgba(168, 55, 255, 0.055);
        }

        .table-row.current-user {
          background:
            linear-gradient(
              90deg,
              rgba(168, 55, 255, 0.16),
              rgba(100, 35, 145, 0.07)
            );

          box-shadow:
            inset 3px 0 0 #a83cff;
        }

        .rank-cell {
          color: #a894b6;

          font-size: 18px;
          font-weight: 750;
        }

        .player-cell {
          display: flex;

          flex-direction: column;

          gap: 5px;
        }

        .player-name {
          color: #ffffff;

          font-size: 16px;
          font-weight: 700;
        }

        .player-you {
          color: #c35eff;

          font-size: 11px;
          font-weight: 800;

          text-transform: uppercase;

          letter-spacing: 0.7px;
        }

        .account-tier {
          color: #73637f;

          font-size: 12px;

          text-transform: capitalize;
        }

        .xp-value {
          color: #d063ff;

          font-size: 16px;
          font-weight: 800;
        }

        .period-xp {
          color: #9f8bab;

          font-size: 12px;

          margin-top: 4px;
        }

        .level-badge {
          display: inline-flex;

          width: fit-content;

          padding: 7px 12px;

          border-radius: 999px;

          background:
            rgba(170, 68, 255, 0.10);

          border:
            1px solid rgba(170, 68, 255, 0.2);

          color: #cba0df;

          font-size: 12px;
          font-weight: 700;
        }

        .streak {
          color: #b9a9c2;

          font-size: 14px;
          font-weight: 600;
        }

        /* ======================================================
           STATES
        ====================================================== */

        .empty-state,
        .loading-state,
        .error-state {
          margin-top: 42px;

          border:
            1px solid rgba(164, 66, 255, 0.18);

          border-radius: 18px;

          background:
            rgba(15, 8, 21, 0.94);

          padding: 60px 30px;

          text-align: center;
        }

        .loading-state {
          color: #9f8cae;
        }

        .error-state {
          color: #ff7373;
        }

        .retry-button {
          margin-top: 20px;

          border: none;

          border-radius: 12px;

          padding: 12px 24px;

          background:
            linear-gradient(
              135deg,
              #a800ff,
              #c438ff
            );

          color: white;

          font-weight: 750;

          cursor: pointer;

          box-shadow:
            0 8px 25px
            rgba(168, 0, 255, 0.25);
        }

        /* ======================================================
           PAGINATION
        ====================================================== */

        .pagination {
          display: flex;

          align-items: center;

          justify-content: center;

          gap: 18px;

          margin-top: 26px;
        }

        .pagination button {
          border:
            1px solid rgba(164, 66, 255, 0.25);

          background:
            rgba(28, 13, 38, 0.85);

          color: #cda4e4;

          border-radius: 10px;

          padding: 9px 18px;

          cursor: pointer;

          font-weight: 650;
        }

        .pagination button:disabled {
          opacity: 0.35;

          cursor: not-allowed;
        }

        .pagination span {
          color: #806d8c;

          font-size: 13px;
        }

        /* ======================================================
           RESPONSIVE
        ====================================================== */

        @media (max-width: 1000px) {

          .table-wrapper {
            overflow-x: auto;
          }

          .table-header,
          .table-row {
            min-width: 850px;
          }

        }

        @media (max-width: 900px) {

          .leaderboard-header {
            padding: 0 5%;
          }

          .top-three {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 600px) {

          .leaderboard-container {
            width: 92%;

            padding-top: 35px;
          }

          .leaderboard-header {
            height: 72px;
          }

          .brand {
            font-size: 20px;
          }

          .header-button {
            padding: 9px 12px;
          }

          .page-title {
            font-size: 38px;
          }

          .period-selector {
            width: 100%;
          }

          .period-button {
            flex: 1;

            padding:
              10px 8px;
          }

        }

      `}</style>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="leaderboard-header">

        <div className="brand">
          Solo System 🚀
        </div>

        <div className="header-actions">

          <button
            className="header-button"
            onClick={() => {
              window.location.href = "/profile";
            }}
          >
            👤 Profile
          </button>

          <button
            className="header-button logout-button"
            onClick={() => {
              localStorage.removeItem("access_token");
              localStorage.removeItem("user");

              window.location.href = "/login";
            }}
          >
            Logout
          </button>

        </div>

      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="leaderboard-container">

        <div className="page-label">
          COMPETITION
        </div>

        <h1 className="page-title">
          <span className="page-title-gradient">
            🏆 Leaderboard
          </span>
        </h1>

        <p className="page-subtitle">
          Compete with other Solo System users.
        </p>

        <div className="ranking-info">
          Ranking: XP → Level → Streak → User ID
        </div>

        {/* ===================================================
            PERIOD SELECTOR
        =================================================== */}

        <div className="period-selector">

          <button
            className={`period-button ${
              period === "all" ? "active" : ""
            }`}
            onClick={() => setPeriod("all")}
          >
            All Time
          </button>

          <button
            className={`period-button ${
              period === "weekly" ? "active" : ""
            }`}
            onClick={() => setPeriod("weekly")}
          >
            Weekly
          </button>

          <button
            className={`period-button ${
              period === "monthly" ? "active" : ""
            }`}
            onClick={() => setPeriod("monthly")}
          >
            Monthly
          </button>

        </div>

        {/* ===================================================
            LOADING
        =================================================== */}

        {loading && (
          <div className="loading-state">
            Loading {getPeriodLabel().toLowerCase()} leaderboard...
          </div>
        )}

        {/* ===================================================
            ERROR
        =================================================== */}

        {!loading && error && (
          <div className="error-state">

            <h2>
              Unable to load leaderboard
            </h2>

            <p>
              {error}
            </p>

            <button
              className="retry-button"
              onClick={loadLeaderboard}
            >
              Try Again
            </button>

          </div>
        )}

        {/* ===================================================
            EMPTY
        =================================================== */}

        {!loading &&
          !error &&
          entries.length === 0 && (
            <div className="empty-state">

              <h2>
                No leaderboard data yet
              </h2>

              <p>
                Complete workouts, quests and habits
                to earn XP.
              </p>

            </div>
          )}

        {/* ===================================================
            LEADERBOARD
        =================================================== */}

        {!loading &&
          !error &&
          entries.length > 0 && (
            <>

              {/* =================================================
                  TOP 3
              ================================================= */}

              <section className="top-three">

                {topThree.map((entry) => {

                  const rankChange =
                    getRankChange(
                      entry.rank_change
                    );

                  return (
                    <div
                      key={entry.user_id}
                      className={`top-card ${
                        entry.rank === 1
                          ? "first"
                          : ""
                      }`}
                    >

                      <div className="medal">
                        {getMedal(entry.rank)}
                      </div>

                      <div className="top-rank">
                        Rank {entry.rank}
                      </div>

                      <div className="top-name">
                        {entry.full_name}
                      </div>

                      {isCurrentUser(entry) && (
                        <div className="you-badge">
                          YOU
                        </div>
                      )}

                      <div className="top-xp">
                        {entry.xp} XP
                      </div>

                      <div className="top-stats">
                        Level {entry.level}
                        {" · "}
                        🔥 {entry.streak}
                        {" "}
                        day
                        {entry.streak === 1
                          ? ""
                          : "s"} streak
                      </div>

                      {rankChange && (
                        <div
                          className={`rank-change ${rankChange.className}`}
                        >
                          {rankChange.text}
                        </div>
                      )}

                    </div>
                  );
                })}

              </section>

              {/* =================================================
                  TABLE
              ================================================= */}

              <section className="table-wrapper">

                <div className="table-header">

                  <div>
                    Rank
                  </div>

                  <div>
                    Player
                  </div>

                  <div>
                    XP
                  </div>

                  <div>
                    Period XP
                  </div>

                  <div>
                    Level
                  </div>

                  <div>
                    Streak
                  </div>

                </div>

                {visibleEntries.map(
                  (entry) => {

                    const current =
                      isCurrentUser(entry);

                    const rankChange =
                      getRankChange(
                        entry.rank_change
                      );

                    return (
                      <div
                        key={entry.user_id}
                        className={`table-row ${
                          current
                            ? "current-user"
                            : ""
                        }`}
                      >

                        {/* RANK */}

                        <div className="rank-cell">

                          {entry.rank <= 3
                            ? getMedal(
                                entry.rank
                              )
                            : `#${entry.rank}`}

                        </div>

                        {/* PLAYER */}

                        <div className="player-cell">

                          <div className="player-name">
                            {entry.full_name}
                          </div>

                          {current && (
                            <div className="player-you">
                              YOU
                            </div>
                          )}

                          <div className="account-tier">
                            {entry.account_tier}
                          </div>

                        </div>

                        {/* XP */}

                        <div>

                          <div className="xp-value">
                            {entry.xp}
                          </div>

                        </div>

                        {/* PERIOD XP */}

                        <div>

                          <div className="xp-value">
                            {entry.period_xp ?? 0}
                          </div>

                          {rankChange && (
                            <div
                              className={`rank-change ${rankChange.className}`}
                              style={{
                                width: "fit-content",
                                marginTop: "6px",
                              }}
                            >
                              {rankChange.text}
                            </div>
                          )}

                        </div>

                        {/* LEVEL */}

                        <div>

                          <span className="level-badge">
                            Lv. {entry.level}
                          </span>

                        </div>

                        {/* STREAK */}

                        <div className="streak">
                          🔥 {entry.streak}
                        </div>

                      </div>
                    );
                  }
                )}

              </section>

              {/* =================================================
                  PAGINATION
              ================================================= */}

              {totalPages > 1 && (
                <div className="pagination">

                  <button
                    disabled={page === 0}
                    onClick={() =>
                      setPage(
                        (previous) =>
                          previous - 1
                      )
                    }
                  >
                    ← Previous
                  </button>

                  <span>
                    Page {page + 1} of{" "}
                    {totalPages}
                  </span>

                  <button
                    disabled={
                      page >=
                      totalPages - 1
                    }
                    onClick={() =>
                      setPage(
                        (previous) =>
                          previous + 1
                      )
                    }
                  >
                    Next →
                  </button>

                </div>
              )}

            </>
          )}

      </main>

    </div>
  );
}