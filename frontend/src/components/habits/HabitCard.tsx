import { motion } from "framer-motion";
import {
  Check,
  Clock3,
  Flame,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Timer,
  Trophy,
  X,
} from "lucide-react";

export type HabitStatus =
  | "not_started"
  | "active"
  | "paused"
  | "completed"
  | "abandoned";

export interface HabitCardData {
  id: number;
  user_id: number;
  habit_id: number;

  status: HabitStatus;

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
    required_duration_minutes: number;

    allowed_start_time: string | null;
    allowed_end_time: string | null;

    is_preset: boolean;
    is_premium: boolean;
    is_active: boolean;

    created_at: string;
  };
}

interface HabitCardProps {
  habit: HabitCardData;

  onStart?: (habitId: number) => void;
  onComplete?: (habitId: number) => void;
  onPause?: (habitId: number) => void;
  onResume?: (habitId: number) => void;
  onAbandon?: (habitId: number) => void;
  onEdit?: (habitId: number) => void;

  loading?: boolean;
}

function formatDate(dateString: string | null) {
  if (!dateString) return null;

  const date = new Date(dateString);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCommitmentDaysRemaining(
  commitmentEndsAt: string | null,
): number | null {
  if (!commitmentEndsAt) return null;

  const now = new Date();
  const end = new Date(commitmentEndsAt);

  const difference = end.getTime() - now.getTime();

  if (difference <= 0) return 0;

  return Math.ceil(difference / (1000 * 60 * 60 * 24));
}

function getCategoryIcon(category: string) {
  const value = category.toLowerCase();

  if (value.includes("fitness")) return "💪";
  if (value.includes("health")) return "❤️";
  if (value.includes("study")) return "📚";
  if (value.includes("work")) return "💼";
  if (value.includes("sleep")) return "😴";
  if (value.includes("mind")) return "🧠";
  if (value.includes("finance")) return "💰";
  if (value.includes("social")) return "🤝";

  return "⚡";
}

function getStatusLabel(status: HabitStatus) {
  switch (status) {
    case "active":
      return "Active";

    case "paused":
      return "Paused";

    case "completed":
      return "Completed";

    case "abandoned":
      return "Abandoned";

    case "not_started":
      return "Not Started";

    default:
      return status;
  }
}

function getStatusClass(status: HabitStatus) {
  switch (status) {
    case "active":
      return "bg-green-500/10 text-green-300 border-green-500/20";

    case "paused":
      return "bg-yellow-500/10 text-yellow-300 border-yellow-500/20";

    case "completed":
      return "bg-purple-500/10 text-purple-300 border-purple-500/20";

    case "abandoned":
      return "bg-red-500/10 text-red-300 border-red-500/20";

    default:
      return "bg-white/5 text-gray-300 border-white/10";
  }
}

export default function HabitCard({
  habit,
  onStart,
  onComplete,
  onPause,
  onResume,
  onAbandon,
  onEdit,
  loading = false,
}: HabitCardProps) {
  const commitmentDaysRemaining = getCommitmentDaysRemaining(
    habit.commitment_ends_at,
  );

  const isLocked =
    habit.commitment_ends_at !== null &&
    commitmentDaysRemaining !== null &&
    commitmentDaysRemaining > 0;

  const isActive = habit.status === "active";
  const isPaused = habit.status === "paused";
  const isCompleted = habit.status === "completed";
  const isAbandoned = habit.status === "abandoned";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#15121f] p-5 shadow-xl shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-500/30 hover:shadow-purple-950/20"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-purple-600/10 blur-3xl transition-opacity duration-300 group-hover:bg-purple-600/20" />

      {/* ========================================================= */}
      {/* HEADER */}
      {/* ========================================================= */}

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          {/* Category icon */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-2xl">
            {getCategoryIcon(habit.habit.category)}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-lg font-bold text-white">
                {habit.habit.title}
              </h3>

              {habit.habit.is_premium && (
                <span className="inline-flex items-center gap-1 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-yellow-300">
                  <Trophy size={10} />
                  Premium
                </span>
              )}
            </div>

            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-gray-500">
              {habit.habit.category}
            </p>
          </div>
        </div>

        {/* Status */}
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(
            habit.status,
          )}`}
        >
          {getStatusLabel(habit.status)}
        </span>
      </div>

      {/* ========================================================= */}
      {/* DESCRIPTION */}
      {/* ========================================================= */}

      {habit.habit.description && (
        <p className="relative mt-4 line-clamp-2 text-sm leading-6 text-gray-400">
          {habit.habit.description}
        </p>
      )}

      {/* ========================================================= */}
      {/* STATS */}
      {/* ========================================================= */}

      <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat
          icon={<Flame size={15} />}
          label="Streak"
          value={`${habit.current_streak}`}
        />

        <Stat
          icon={<Trophy size={15} />}
          label="Best"
          value={`${habit.longest_streak}`}
        />

        <Stat
          icon={<Check size={15} />}
          label="Completed"
          value={`${habit.total_completions}`}
        />

        <Stat
          icon={<span className="text-xs font-bold">XP</span>}
          label="Reward"
          value={`+${habit.habit.xp_reward}`}
        />
      </div>

      {/* ========================================================= */}
      {/* DURATION */}
      {/* ========================================================= */}

      {habit.habit.required_duration_minutes > 0 && (
        <div className="relative mt-4 flex items-center justify-between rounded-xl border border-white/5 bg-black/20 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Timer size={16} className="text-purple-400" />

            <span>Required duration</span>
          </div>

          <span className="font-semibold text-white">
            {habit.habit.required_duration_minutes} min
          </span>
        </div>
      )}

      {/* ========================================================= */}
      {/* COMMITMENT */}
      {/* ========================================================= */}

      {habit.commitment_started_at && habit.commitment_ends_at && (
        <div className="relative mt-3 rounded-xl border border-purple-500/10 bg-purple-500/5 px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-purple-500/10 p-2 text-purple-400">
              <ShieldCheck size={16} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Commitment
                </span>

                {isLocked && (
                  <span className="flex items-center gap-1 text-xs font-medium text-purple-300">
                    <Lock size={12} />
                    Locked
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-gray-300">
                {isLocked
                  ? `${commitmentDaysRemaining} ${
                      commitmentDaysRemaining === 1 ? "day" : "days"
                    } remaining`
                  : "Commitment completed"}
              </p>

              <p className="mt-1 text-[11px] text-gray-500">
                Until {formatDate(habit.commitment_ends_at)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TIME WINDOW */}
      {/* ========================================================= */}

      {(habit.habit.allowed_start_time ||
        habit.habit.allowed_end_time) && (
        <div className="relative mt-3 flex items-center gap-2 text-xs text-gray-500">
          <Clock3 size={14} className="text-purple-400" />

          <span>
            Time window:{" "}
            <span className="font-medium text-gray-300">
              {habit.habit.allowed_start_time ?? "--:--"}
              {" — "}
              {habit.habit.allowed_end_time ?? "--:--"}
            </span>
          </span>
        </div>
      )}

      {/* ========================================================= */}
      {/* LAST COMPLETED */}
      {/* ========================================================= */}

      {habit.last_completed_date && (
        <div className="mt-3 text-xs text-gray-500">
          Last completed:{" "}
          <span className="text-gray-300">
            {formatDate(habit.last_completed_date)}
          </span>
        </div>
      )}

      {/* ========================================================= */}
      {/* ACTIONS */}
      {/* ========================================================= */}

      <div className="relative mt-5 flex flex-wrap gap-2">
        {/* NOT STARTED */}
        {habit.status === "not_started" && (
          <button
            type="button"
            disabled={loading}
            onClick={() => onStart?.(habit.id)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play size={16} />
            Start Habit
          </button>
        )}

        {/* ACTIVE */}
        {isActive && (
          <>
            <button
              type="button"
              disabled={loading}
              onClick={() => onComplete?.(habit.id)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check size={16} />
              Complete
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onPause?.(habit.id)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pause size={15} />
              Pause
            </button>
          </>
        )}

        {/* PAUSED */}
        {isPaused && (
          <button
            type="button"
            disabled={loading}
            onClick={() => onResume?.(habit.id)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Resume
          </button>
        )}

        {/* COMPLETED */}
        {isCompleted && (
          <div className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-2.5 text-sm font-semibold text-green-300">
            <Check size={16} />
            Completed
          </div>
        )}

        {/* EDIT */}
        {!isAbandoned && (
          <button
            type="button"
            disabled={loading || isLocked}
            onClick={() => onEdit?.(habit.id)}
            title={
              isLocked
                ? "This habit is locked during its commitment period."
                : "Edit habit"
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLocked ? <Lock size={15} /> : "Edit"}
          </button>
        )}

        {/* ABANDON */}
        {!isCompleted && !isAbandoned && (
          <button
            type="button"
            disabled={loading}
            onClick={() => onAbandon?.(habit.id)}
            title="Abandon habit"
            className="inline-flex items-center justify-center rounded-xl border border-red-500/10 bg-red-500/5 px-3 py-2.5 text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ========================================================= */}
      {/* LOADING OVERLAY */}
      {/* ========================================================= */}

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/30 backdrop-blur-[1px]">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-purple-500" />
        </div>
      )}
    </motion.div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-black/20 px-3 py-3">
      <div className="flex items-center gap-1.5 text-gray-500">
        {icon}
        <span className="text-[11px] font-medium">{label}</span>
      </div>

      <p className="mt-1 text-base font-bold text-white">{value}</p>
    </div>
  );
}