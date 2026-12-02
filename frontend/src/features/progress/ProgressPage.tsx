import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import apiClient from "@/api/axios";

interface ProgressData {
  user_id: number;
  xp: number;
  level: number;
  streak: number;
  last_workout_date: string | null;
}

export default function ProgressPage() {
  const navigate = useNavigate();

  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get<ProgressData>(
        "/progress/me"
      );

      setProgress(response.data);
    } catch (err: any) {
      console.error("Progress loading error:", err);

      const message =
        err.response?.data?.detail ||
        "Unable to load your progress.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08050d] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-500" />

          <p className="mt-4 text-gray-400">
            Loading your progress...
          </p>
        </div>
      </div>
    );
  }

  /* ============================================================
     ERROR
  ============================================================ */

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08050d] px-6 text-white">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <h2 className="text-2xl font-bold text-red-400">
            Unable to load progress
          </h2>

          <p className="mt-3 text-gray-400">
            {error}
          </p>

          <button
            onClick={loadProgress}
            className="mt-6 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-500"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const xp = progress?.xp ?? 0;
  const level = progress?.level ?? 1;
  const streak = progress?.streak ?? 0;

  return (
    <div className="min-h-screen bg-[#08050d] text-white">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="border-b border-purple-500/10 bg-[#100b16]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5">

          <button
            onClick={() => navigate("/dashboard")}
            className="text-2xl font-bold text-purple-400 transition hover:text-purple-300"
          >
            Solo System 🚀
          </button>

          <div className="flex items-center gap-4">

            <button
              onClick={() => navigate("/profile")}
              className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-6 py-2 text-purple-300 transition hover:bg-purple-500/20"
            >
              👤 Profile
            </button>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-purple-500/20 px-6 py-2 text-gray-300 transition hover:bg-white/5"
            >
              Logout
            </button>

          </div>
        </div>
      </header>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main className="mx-auto max-w-7xl px-8 py-14">

        {/* TITLE */}

        <section>
          <p className="text-sm font-medium uppercase tracking-wide text-purple-400">
            Your Progress
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Character Progression 📈
          </h1>

          <p className="mt-3 text-lg text-gray-400">
            Everything you do contributes to your Solo System.
          </p>
        </section>

        {/* ====================================================
            MAIN STATS
        ==================================================== */}

        <section className="mt-12 grid gap-6 md:grid-cols-3">

          <ProgressCard
            icon="⚡"
            title="Experience"
            value={`${xp} XP`}
            description="Total experience earned"
          />

          <ProgressCard
            icon="🏆"
            title="Level"
            value={`Level ${level}`}
            description="Current character level"
          />

          <ProgressCard
            icon="🔥"
            title="Streak"
            value={`${streak} days`}
            description="Current day streak"
          />

        </section>

        {/* ====================================================
            XP PROGRESS
        ==================================================== */}

        <section className="mt-10 rounded-2xl border border-purple-500/10 bg-[#15111a] p-8">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-2xl font-bold">
                Level Progress
              </h2>

              <p className="mt-2 text-gray-400">
                Keep completing habits, workouts and quests.
              </p>
            </div>

            <div className="text-right">
              <p className="text-3xl font-bold text-purple-400">
                {xp} XP
              </p>

              <p className="text-sm text-gray-500">
                Level {level}
              </p>
            </div>

          </div>

          {/* XP BAR */}

          <div className="mt-8">

            <div className="h-4 overflow-hidden rounded-full bg-gray-800">

              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${Math.min((xp % 100), 100)}%`,
                }}
                transition={{
                  duration: 1,
                }}
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-500"
              />

            </div>

            <div className="mt-3 flex justify-between text-sm text-gray-500">
              <span>
                Level {level}
              </span>

              <span>
                Level {level + 1}
              </span>
            </div>

          </div>

        </section>

        {/* ====================================================
            STREAK
        ==================================================== */}

        <section className="mt-10 grid gap-6 md:grid-cols-2">

          <div className="rounded-2xl border border-purple-500/10 bg-[#15111a] p-8">

            <div className="text-4xl">
              🔥
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              Current Streak
            </h2>

            <p className="mt-3 text-5xl font-bold text-purple-400">
              {streak}
            </p>

            <p className="mt-2 text-gray-500">
              consecutive days
            </p>

          </div>

          <div className="rounded-2xl border border-purple-500/10 bg-[#15111a] p-8">

            <div className="text-4xl">
              📅
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              Last Activity
            </h2>

            <p className="mt-5 text-xl font-semibold text-purple-400">
              {progress?.last_workout_date
                ? progress.last_workout_date
                : "No activity yet"}
            </p>

            <p className="mt-2 text-gray-500">
              Most recent recorded activity
            </p>

          </div>

        </section>

        {/* ====================================================
            NAVIGATION
        ==================================================== */}

        <section className="mt-10 grid gap-4 sm:grid-cols-3">

          <NavigationButton
            icon="🔥"
            title="Habits"
            onClick={() => navigate("/habits")}
          />

          <NavigationButton
            icon="🏋️"
            title="Workouts"
            onClick={() => navigate("/workouts")}
          />

          <NavigationButton
            icon="⚔️"
            title="Quests"
            onClick={() => navigate("/quests")}
          />

        </section>

      </main>
    </div>
  );
}

/* ============================================================
   PROGRESS CARD
============================================================ */

function ProgressCard({
  icon,
  title,
  value,
  description,
}: {
  icon: string;
  title: string;
  value: string;
  description: string;
}) {
  return (
    <motion.div
      whileHover={{
        y: -4,
      }}
      className="rounded-2xl border border-purple-500/10 bg-[#15111a] p-7 transition hover:border-purple-500/30"
    >

      <div className="text-4xl">
        {icon}
      </div>

      <p className="mt-5 text-sm font-medium text-gray-400">
        {title}
      </p>

      <p className="mt-3 text-4xl font-bold text-purple-400">
        {value}
      </p>

      <p className="mt-2 text-gray-500">
        {description}
      </p>

    </motion.div>
  );
}

/* ============================================================
   NAVIGATION BUTTON
============================================================ */

function NavigationButton({
  icon,
  title,
  onClick,
}: {
  icon: string;
  title: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{
        y: -3,
      }}
      whileTap={{
        scale: 0.98,
      }}
      onClick={onClick}
      className="flex items-center gap-4 rounded-2xl border border-purple-500/10 bg-[#15111a] p-5 text-left transition hover:border-purple-500/30 hover:bg-[#1a1421]"
    >

      <span className="text-3xl">
        {icon}
      </span>

      <span className="font-semibold">
        {title}
      </span>

      <span className="ml-auto text-purple-400">
        →
      </span>

    </motion.button>
  );
}