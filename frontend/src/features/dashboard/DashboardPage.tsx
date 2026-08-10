import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import apiClient from "@/api/axios";

interface User {
  id: number;
  full_name: string;
  email: string;
}

interface UserProgress {
  user_id: number;
  xp: number;
  level: number;
  streak: number;
  last_workout_date: string | null;
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [userRes, progressRes] = await Promise.all([
          apiClient.get<User>("/auth/me"),
          apiClient.get<UserProgress>("/progress/me"),
        ]);

        setUser(userRes.data);
        setProgress(progressRes.data);
        localStorage.setItem("user", JSON.stringify(userRes.data));
      } catch (err: any) {
        console.error("Failed to load dashboard data:", err);
        setError("Unable to load live dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08050d] text-white">
        <div className="text-center">
          <div className="text-5xl animate-bounce">🚀</div>

          <p className="mt-4 text-gray-400">
            Loading your Solo System...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08050d] text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold">
            Unable to load your account.
          </h2>

          <button
            onClick={() => navigate("/login")}
            className="mt-4 rounded-xl bg-purple-600 px-5 py-2 text-white hover:bg-purple-500 transition"
          >
            Back to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#08050d] text-white">

      {/* Navbar */}
      <nav className="border-b border-purple-500/10 bg-white/5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5">

          <h1 className="text-2xl font-bold text-purple-400">
            Solo System 🚀
          </h1>

          <button
            onClick={handleLogout}
            className="
              rounded-xl
              border border-purple-500/20
              bg-white/5
              px-5
              py-2
              text-sm
              text-gray-300
              transition
              hover:bg-purple-500/10
              hover:text-white
            "
          >
            Logout
          </button>

        </div>
      </nav>

      {/* Dashboard */}
      <section className="mx-auto max-w-7xl px-8 py-12">

        {error && (
          <div className="mb-6 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-sm text-purple-400">
            YOUR SOLO JOURNEY
          </p>

          <h2 className="mt-2 text-4xl font-bold">
            Welcome back,{" "}
            <span className="text-purple-400">
              {user.full_name}
            </span>{" "}
            👋
          </h2>

          <p className="mt-3 text-gray-400">
            This is your personal command center.
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {user.email}
          </p>
        </motion.div>

        {/* Stats */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">

          <DashboardCard
            title="Level"
            value={progress ? String(progress.level) : "1"}
            description="Current level"
          />

          <DashboardCard
            title="XP"
            value={progress ? String(progress.xp) : "0"}
            description="Experience points"
          />

          <DashboardCard
            title="Streak"
            value={progress ? `${progress.streak} 🔥` : "0 🔥"}
            description="Day streak"
          />

        </div>

        {/* Modules */}
        <div className="mt-10">

          <h3 className="text-2xl font-bold">
            Your Modules
          </h3>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            {/* WORKOUTS */}
            <ModuleCard
              emoji="🏋️"
              title="Workouts"
              description="Track your fitness journey"
              onClick={() => {
                console.log("Workouts clicked");
                navigate("/workouts");
              }}
            />

            {/* QUESTS */}
            <ModuleCard
              emoji="📚"
              title="Quests"
              description="Complete your daily missions"
            />

            {/* HABITS */}
            <ModuleCard
              emoji="🎯"
              title="Habits"
              description="Build better habits"
            />

            {/* PROGRESS */}
            <ModuleCard
              emoji="📈"
              title="Progress"
              description="Track your overall growth"
            />

          </div>

        </div>

      </section>

    </main>
  );
}

/* -------------------------------------------------- */
/* Dashboard Card */
/* -------------------------------------------------- */

function DashboardCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="
        rounded-2xl
        border border-purple-500/10
        bg-white/5
        p-6
        backdrop-blur-xl
      "
    >
      <p className="text-gray-400">
        {title}
      </p>

      <p className="mt-2 text-4xl font-bold text-purple-400">
        {value}
      </p>

      <p className="mt-2 text-sm text-gray-500">
        {description}
      </p>
    </motion.div>
  );
}

/* -------------------------------------------------- */
/* Module Card */
/* -------------------------------------------------- */

function ModuleCard({
  emoji,
  title,
  description,
  onClick,
}: {
  emoji: string;
  title: string;
  description: string;
  onClick?: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="
        w-full
        cursor-pointer
        rounded-2xl
        border border-purple-500/10
        bg-white/5
        p-6
        text-left
        backdrop-blur-xl
        transition
        hover:border-purple-500/30
        focus:outline-none
        focus:ring-2
        focus:ring-purple-500/40
      "
    >
      <div className="text-3xl">
        {emoji}
      </div>

      <h4 className="mt-4 text-xl font-semibold">
        {title}
      </h4>

      <p className="mt-2 text-sm text-gray-400">
        {description}
      </p>
    </motion.button>
  );
}