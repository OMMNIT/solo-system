import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import apiClient from "@/api/axios";

interface Progress {
  user_id: number;
  xp: number;
  level: number;
  streak: number;
  last_workout_date: string | null;
}

interface User {
  id?: number;
  full_name?: string;
  email?: string;
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User>({});
  const [progress, setProgress] = useState<Progress | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      // --------------------------------------------------------
      // Load logged-in user
      // --------------------------------------------------------

      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          console.warn("Unable to parse stored user.");
        }
      }

      // --------------------------------------------------------
      // Load REAL progress from backend
      // --------------------------------------------------------

      const response = await apiClient.get<Progress>("/progress/me");

      setProgress(response.data);
    } catch (err: any) {
      console.error("Dashboard loading error:", err);

      const message =
        err.response?.data?.detail ||
        "Unable to load your progress.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------------------------------
  // Logout
  // ------------------------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // ------------------------------------------------------------
  // Loading state
  // ------------------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08050d] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-500" />

          <p className="mt-4 text-gray-400">
            Loading your Solo System...
          </p>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // Error state
  // ------------------------------------------------------------

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08050d] px-6 text-white">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <h2 className="text-2xl font-bold text-red-400">
            Unable to load dashboard
          </h2>

          <p className="mt-3 text-gray-400">
            {error}
          </p>

          <button
            onClick={loadDashboard}
            className="mt-6 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-500"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // Real backend values
  // ------------------------------------------------------------

  const xp = progress?.xp ?? 0;
  const level = progress?.level ?? 1;
  const streak = progress?.streak ?? 0;

  const fullName = user?.full_name || "Warrior";
  const email = user?.email || "";

  // ------------------------------------------------------------
  // Modules
  // ------------------------------------------------------------

  const modules = [
    {
      title: "Habits",
      description: "Build powerful daily habits",
      icon: "🔥",
      path: "/habits",
    },

    {
      title: "Workouts",
      description: "Track your fitness journey",
      icon: "🏋️",
      path: "/workouts",
    },

    {
      title: "Quests",
      description: "Complete your daily missions",
      icon: "⚔️",
      path: "/quests",
    },

    {
      title: "Leaderboard",
      description: "Compete with the Solo community",
      icon: "🏆",
      path: "/leaderboard",
    },

    {
      title: "Profile",
      description: "View your character and progression",
      icon: "👤",
      path: "/profile",
    },

    {
      title: "Progress",
      description: "Track your overall growth",
      icon: "📈",
      path: "/progress",
    },
  ];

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

        {/* ====================================================
            WELCOME
        ==================================================== */}

        <section>

          <p className="text-sm font-medium uppercase tracking-wide text-purple-400">
            Your Solo Journey
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Welcome back{" "}
            <span className="text-purple-400">
              {fullName}
            </span>{" "}
            👋
          </h1>

          <p className="mt-3 text-lg text-gray-400">
            This is your personal command center.
          </p>

          {email && (
            <p className="mt-2 text-gray-500">
              {email}
            </p>
          )}

        </section>

        {/* ====================================================
            STATS
        ==================================================== */}

        <section className="mt-12 grid gap-6 md:grid-cols-3">

          <StatCard
            title="Level"
            value={level}
            description="Current level"
          />

          <StatCard
            title="XP"
            value={xp}
            description="Experience points"
          />

          <StatCard
            title="Streak"
            value={`${streak} 🔥`}
            description="Day streak"
          />

        </section>

        {/* ====================================================
            MODULES
        ==================================================== */}

        <section className="mt-14">

          <h2 className="text-3xl font-bold">
            Your Modules
          </h2>

          <p className="mt-2 text-gray-400">
            Build your system one day at a time.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {modules.map((module, index) => (
              <motion.button
                key={module.title}
                type="button"

                initial={{
                  opacity: 0,
                  y: 20,
                }}

                animate={{
                  opacity: 1,
                  y: 0,
                }}

                transition={{
                  duration: 0.4,
                  delay: index * 0.08,
                }}

                whileHover={{
                  y: -5,
                  scale: 1.02,
                }}

                whileTap={{
                  scale: 0.98,
                }}

                onClick={() => navigate(module.path)}

                className="group rounded-2xl border border-purple-500/10 bg-[#15111a] p-7 text-left transition hover:border-purple-500/40 hover:bg-[#1a1421] hover:shadow-[0_0_35px_rgba(168,85,247,0.12)]"
              >

                <div className="text-4xl">
                  {module.icon}
                </div>

                <h3 className="mt-5 text-2xl font-semibold">
                  {module.title}
                </h3>

                <p className="mt-2 text-gray-400">
                  {module.description}
                </p>

                <div className="mt-6 text-sm font-semibold text-purple-400 transition group-hover:text-purple-300">
                  Open →
                </div>

              </motion.button>
            ))}

          </div>

        </section>

      </main>
    </div>
  );
}


/* ============================================================
   STAT CARD
   ============================================================ */

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string | number;
  description: string;
}) {
  return (
    <motion.div
      whileHover={{
        y: -3,
      }}

      className="rounded-2xl border border-purple-500/10 bg-[#15111a] p-7"
    >

      <p className="text-sm font-medium text-gray-400">
        {title}
      </p>

      <p className="mt-4 text-4xl font-bold text-purple-400">
        {value}
      </p>

      <p className="mt-2 text-gray-500">
        {description}
      </p>

    </motion.div>
  );
}