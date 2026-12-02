import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  getActiveHabits,
  getHabitSummary,
  startHabit,
  completeHabit,
} from "@/api/habits";

interface Habit {
  id: number;
  user_id: number;
  habit_id: number;
  status: string;

  commitment_started_at: string | null;
  commitment_ends_at: string | null;

  current_streak: number;
  longest_streak: number;
  last_completed_date: string | null;
  total_completions: number;

  created_at: string;
  updated_at: string;

  habit: {
    id: number;
    title: string;
    description: string | null;
    category: string;
    habit_type: string;
    xp_reward: number;
    required_duration_minutes: number | null;
    allowed_start_time: string | null;
    allowed_end_time: string | null;
    is_preset: boolean;
    is_premium: boolean;
    is_active: boolean;
  };
}

interface HabitSummary {
  total_habits: number;
  active_habits: number;
  completed_today: number;
  current_best_streak: number;
  total_completions: number;
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [summary, setSummary] = useState<HabitSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadHabits = async () => {
    try {
      setLoading(true);
      setError("");

      const [habitsResponse, summaryResponse] = await Promise.all([
        getActiveHabits(),
        getHabitSummary(),
      ]);

      setHabits(habitsResponse);
      setSummary(summaryResponse);
    } catch (err: any) {
      console.error("Failed to load habits:", err);

      setError(
        err?.response?.data?.detail ||
          "Unable to load your habits."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHabits();
  }, []);

  const handleStart = async (habitId: number) => {
    try {
      setActionLoading(habitId);
      setError("");
      setMessage("");

      await startHabit(habitId);

      setMessage("Habit started successfully.");

      await loadHabits();
    } catch (err: any) {
      console.error("Failed to start habit:", err);

      setError(
        err?.response?.data?.detail ||
          "Unable to start this habit."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (habitId: number, duration: number) => {
    try {
      setActionLoading(habitId);
      setError("");
      setMessage("");

      await completeHabit(habitId, {
        duration_minutes: duration,
        started_at: null,
      });

      setMessage("🔥 Habit completed! XP awarded.");

      await loadHabits();
    } catch (err: any) {
      console.error("Failed to complete habit:", err);

      setError(
        err?.response?.data?.detail ||
          "Unable to complete this habit."
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#08030f] text-white">
      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <header className="border-b border-white/5 bg-[#0d0715]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-extrabold">
              <span className="bg-gradient-to-r from-purple-300 via-fuchsia-400 to-purple-500 bg-clip-text text-transparent">
                Habits
              </span>{" "}
              🔥
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Build consistency. Build yourself.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="rounded-xl border border-purple-500/20 bg-purple-500/10 px-4 py-2 text-sm font-semibold text-purple-300 transition hover:border-purple-500/40 hover:bg-purple-500/20 hover:text-white"
          >
            ← Back
          </button>
        </div>
      </header>

      {/* ====================================================== */}
      {/* MAIN */}
      {/* ====================================================== */}

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Loading */}
        {loading && (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-500" />

              <p className="mt-4 text-gray-400">
                Loading your habits...
              </p>
            </div>
          </div>
        )}

        {!loading && (
          <>
            {/* ================================================== */}
            {/* TITLE */}
            {/* ================================================== */}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-sm font-semibold uppercase tracking-widest text-purple-400">
                YOUR DAILY SYSTEM
              </p>

              <h2 className="mt-2 text-4xl font-extrabold">
                Your Habits
              </h2>

              <p className="mt-3 max-w-2xl text-gray-400">
                Small actions repeated consistently create massive
                results.
              </p>
            </motion.div>

            {/* ================================================== */}
            {/* ERROR */}
            {/* ================================================== */}

            {error && (
              <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* ================================================== */}
            {/* SUCCESS */}
            {/* ================================================== */}

            {message && (
              <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                {message}
              </div>
            )}

            {/* ================================================== */}
            {/* SUMMARY */}
            {/* ================================================== */}

            {summary && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SummaryCard
                  icon="🎯"
                  label="Active Habits"
                  value={summary.active_habits}
                />

                <SummaryCard
                  icon="✅"
                  label="Completed Today"
                  value={summary.completed_today}
                />

                <SummaryCard
                  icon="🔥"
                  label="Best Current Streak"
                  value={summary.current_best_streak}
                />

                <SummaryCard
                  icon="🏆"
                  label="Total Completions"
                  value={summary.total_completions}
                />
              </div>
            )}

            {/* ================================================== */}
            {/* HABITS */}
            {/* ================================================== */}

            <div className="mt-10">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-2xl font-bold">
                  Active Habits
                </h3>

                <span className="rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1 text-sm text-purple-300">
                  {habits.length} active
                </span>
              </div>

              {habits.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-12 text-center">
                  <div className="text-5xl">🌱</div>

                  <h3 className="mt-5 text-xl font-bold">
                    No active habits
                  </h3>

                  <p className="mt-2 text-gray-500">
                    Your habit system is waiting for you to create
                    your first habit.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 lg:grid-cols-2">
                  {habits.map((userHabit, index) => {
                    const habit = userHabit.habit;

                    const isCompletedToday =
                      userHabit.last_completed_date ===
                      new Date().toISOString().split("T")[0];

                    const duration =
                      habit.required_duration_minutes || 0;

                    return (
                      <motion.div
                        key={userHabit.id}
                        initial={{
                          opacity: 0,
                          y: 20,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        transition={{
                          delay: index * 0.08,
                        }}
                        className="rounded-3xl border border-purple-500/15 bg-[#110b18]/80 p-6 shadow-[0_0_40px_rgba(168,85,247,0.05)] backdrop-blur-xl"
                      >
                        {/* Habit header */}
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-xl font-bold">
                                {habit.title}
                              </h4>

                              {isCompletedToday && (
                                <span className="rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-semibold text-green-400">
                                  Completed
                                </span>
                              )}
                            </div>

                            <p className="mt-2 text-sm text-gray-500">
                              {habit.description}
                            </p>
                          </div>

                          <div className="shrink-0 rounded-xl border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-center">
                            <div className="text-lg font-bold text-purple-300">
                              +{habit.xp_reward}
                            </div>

                            <div className="text-[10px] uppercase text-gray-500">
                              XP
                            </div>
                          </div>
                        </div>

                        {/* Category */}
                        <div className="mt-5 flex flex-wrap gap-2">
                          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-gray-400">
                            {habit.category}
                          </span>

                          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-gray-400">
                            {habit.habit_type}
                          </span>

                          {duration > 0 && (
                            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-gray-400">
                              ⏱ {duration} min
                            </span>
                          )}
                        </div>

                        {/* Stats */}
                        <div className="mt-6 grid grid-cols-3 gap-3">
                          <HabitStat
                            label="Streak"
                            value={`🔥 ${userHabit.current_streak}`}
                          />

                          <HabitStat
                            label="Best"
                            value={userHabit.longest_streak}
                          />

                          <HabitStat
                            label="Done"
                            value={userHabit.total_completions}
                          />
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex gap-3">
                          {!isCompletedToday && (
                            <>
                              <button
                                type="button"
                                disabled={
                                  actionLoading === userHabit.id
                                }
                                onClick={() =>
                                  handleStart(userHabit.id)
                                }
                                className="flex-1 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-3 font-semibold text-purple-300 transition hover:bg-purple-500/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {actionLoading === userHabit.id
                                  ? "Working..."
                                  : "▶ Start"}
                              </button>

                              <button
                                type="button"
                                disabled={
                                  actionLoading === userHabit.id
                                }
                                onClick={() =>
                                  handleComplete(
                                    userHabit.id,
                                    duration
                                  )
                                }
                                className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-3 font-semibold shadow-[0_0_25px_rgba(168,85,247,0.2)] transition hover:shadow-[0_0_35px_rgba(168,85,247,0.35)] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {actionLoading === userHabit.id
                                  ? "Completing..."
                                  : "✓ Complete"}
                              </button>
                            </>
                          )}

                          {isCompletedToday && (
                            <div className="w-full rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-center font-semibold text-green-400">
                              🔥 Completed for today
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

/* ============================================================ */
/* SUMMARY CARD */
/* ============================================================ */

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: number;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-white/10 bg-[#110b18]/80 p-5"
    >
      <div className="text-2xl">{icon}</div>

      <div className="mt-3 text-3xl font-extrabold text-purple-300">
        {value}
      </div>

      <div className="mt-1 text-sm text-gray-500">
        {label}
      </div>
    </motion.div>
  );
}

/* ============================================================ */
/* HABIT STAT */
/* ============================================================ */

function HabitStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
      <div className="text-sm font-bold text-white">
        {value}
      </div>

      <div className="mt-1 text-xs text-gray-600">
        {label}
      </div>
    </div>
  );
}