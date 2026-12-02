import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import apiClient from "@/api/axios";

interface Quest {
  id: number;
  creator_id: number | null;
  title: string;
  description: string | null;
  quest_type: "daily" | "timed" | "custom";
  xp_reward: number;
  required_duration_minutes: number;
  is_preset: boolean;
  is_premium: boolean;
  created_at: string;
}

interface UserQuest {
  id: number;
  user_id: number;
  quest_id: number;
  status: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  quest: Quest;
}

interface QuestCompleteResponse {
  message: string;
  xp_earned: number;
  user_quest: UserQuest;
  total_xp: number;
  level: number;
}

export default function QuestsPage() {
  const navigate = useNavigate();

  const [quests, setQuests] = useState<Quest[]>([]);
  const [activeQuests, setActiveQuests] = useState<UserQuest[]>([]);
  const [history, setHistory] = useState<UserQuest[]>([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Custom quest modal
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questType, setQuestType] = useState<
    "daily" | "timed" | "custom"
  >("custom");
  const [xpReward, setXpReward] = useState("50");
  const [duration, setDuration] = useState("");

  const [creating, setCreating] = useState(false);

  const token = localStorage.getItem("access_token");

  // ============================================================
  // Fetch all quest data
  // ============================================================

  const fetchQuestData = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [questsResponse, activeResponse, historyResponse] =
        await Promise.all([
          apiClient.get<Quest[]>("/quests"),
          apiClient.get<UserQuest[]>("/quests/active"),
          apiClient.get<UserQuest[]>("/quests/history"),
        ]);

      setQuests(questsResponse.data);
      setActiveQuests(activeResponse.data);
      setHistory(historyResponse.data);
    } catch (err: any) {
      console.error("Failed to load quests:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load quests. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestData();
  }, []);

  // ============================================================
  // Helpers
  // ============================================================

  const getActiveQuest = (questId: number) => {
    return activeQuests.find(
      (userQuest) => userQuest.quest_id === questId
    );
  };

  const isCompleted = (questId: number) => {
    return history.some(
      (userQuest) =>
        userQuest.quest_id === questId &&
        userQuest.status === "completed"
    );
  };

  const formatDate = (value: string | null) => {
    if (!value) {
      return "-";
    }

    return new Date(value).toLocaleString();
  };

  const getQuestIcon = (quest: Quest) => {
    if (quest.quest_type === "timed") {
      return "⏱️";
    }

    if (quest.quest_type === "custom") {
      return "🎯";
    }

    return "⚔️";
  };

  // ============================================================
  // Start Quest
  // ============================================================

  const startQuest = async (quest: Quest) => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setActionLoading(quest.id);
      setError("");
      setSuccess("");

      const response = await apiClient.post<UserQuest>(
        `/quests/${quest.id}/start`
      );

      const startedQuest = response.data;

      setActiveQuests((current) => {
        const alreadyExists = current.some(
          (item) => item.id === startedQuest.id
        );

        if (alreadyExists) {
          return current;
        }

        return [startedQuest, ...current];
      });

      setSuccess(`Quest started: ${quest.title}`);

      // Refresh because backend is authoritative
      await fetchQuestData();
    } catch (err: any) {
      console.error("Failed to start quest:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to start this quest."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ============================================================
  // Complete Quest
  // ============================================================

  const completeQuest = async (userQuest: UserQuest) => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setActionLoading(userQuest.quest_id);
      setError("");
      setSuccess("");

      const response =
        await apiClient.post<QuestCompleteResponse>(
          `/quests/user-quests/${userQuest.id}/complete`
        );

      const result = response.data;

      setSuccess(
        `${result.message} You are now Level ${result.level} with ${result.total_xp} XP.`
      );

      // Refresh active quests + history
      await fetchQuestData();
    } catch (err: any) {
      console.error("Failed to complete quest:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to complete this quest."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ============================================================
  // Create Custom Quest
  // ============================================================

  const openCreateModal = () => {
    setTitle("");
    setDescription("");
    setQuestType("custom");
    setXpReward("50");
    setDuration("");

    setError("");
    setSuccess("");

    setShowCreate(true);
  };

  const createQuest = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a quest title.");
      return;
    }

    const xp = Number(xpReward);

    if (!Number.isInteger(xp) || xp < 1 || xp > 10000) {
      setError("XP reward must be between 1 and 10000.");
      return;
    }

    const requiredDuration =
      duration.trim() === "" ? 0 : Number(duration);

    if (
      !Number.isInteger(requiredDuration) ||
      requiredDuration < 0 ||
      requiredDuration > 1440
    ) {
      setError(
        "Duration must be between 0 and 1440 minutes."
      );
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const response = await apiClient.post<Quest>(
        "/quests",
        {
          title: title.trim(),
          description: description.trim() || null,
          quest_type: questType,
          xp_reward: xp,
          required_duration_minutes: requiredDuration,
        }
      );

      setQuests((current) => [
        response.data,
        ...current,
      ]);

      setShowCreate(false);

      setSuccess(
        `Quest "${response.data.title}" created successfully.`
      );
    } catch (err: any) {
      console.error("Failed to create quest:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to create custom quest."
      );
    } finally {
      setCreating(false);
    }
  };

  // ============================================================
  // Statistics
  // ============================================================

  const presetQuests = quests.filter(
    (quest) => quest.is_preset
  );

  const customQuests = quests.filter(
    (quest) => !quest.is_preset
  );

  const completedCount = history.filter(
    (userQuest) => userQuest.status === "completed"
  ).length;

  // ============================================================
  // Render
  // ============================================================

  return (
    <main className="min-h-screen bg-[#08050d] text-white">

      {/* ================================================== */}
      {/* Navbar */}
      {/* ================================================== */}

      <nav className="border-b border-purple-500/10 bg-white/5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5">

          <button
            onClick={() => navigate("/dashboard")}
            className="text-2xl font-bold text-purple-400"
          >
            Solo System 🚀
          </button>

          <button
            onClick={() => navigate("/dashboard")}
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
            ← Dashboard
          </button>

        </div>
      </nav>

      {/* ================================================== */}
      {/* Main Content */}
      {/* ================================================== */}

      <section className="mx-auto max-w-7xl px-8 py-12">

        {/* Header */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

            <div>
              <p className="text-sm font-medium text-purple-400">
                YOUR RPG JOURNEY
              </p>

              <h1 className="mt-2 text-4xl font-bold">
                Quests ⚔️
              </h1>

              <p className="mt-3 text-gray-400">
                Complete missions, earn XP and level up.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="
                rounded-2xl
                bg-gradient-to-r
                from-purple-600
                to-fuchsia-600
                px-6
                py-3
                font-semibold
                text-white
                shadow-[0_0_30px_rgba(168,85,247,.35)]
                transition
                hover:scale-105
              "
            >
              + Create Quest
            </button>

          </div>
        </motion.div>

        {/* ================================================== */}
        {/* Messages */}
        {/* ================================================== */}

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-center text-sm text-green-400">
            {success}
          </div>
        )}

        {/* ================================================== */}
        {/* Stats */}
        {/* ================================================== */}

        {!loading && (
          <div className="mt-10 grid gap-6 md:grid-cols-3">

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
              <p className="text-sm text-gray-400">
                Available Quests
              </p>

              <p className="mt-2 text-4xl font-bold text-purple-400">
                {quests.length}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Missions available
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="
                rounded-2xl
                border border-yellow-500/10
                bg-white/5
                p-6
                backdrop-blur-xl
              "
            >
              <p className="text-sm text-gray-400">
                Active Quests
              </p>

              <p className="mt-2 text-4xl font-bold text-yellow-400">
                {activeQuests.length}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Currently in progress
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="
                rounded-2xl
                border border-green-500/10
                bg-white/5
                p-6
                backdrop-blur-xl
              "
            >
              <p className="text-sm text-gray-400">
                Completed
              </p>

              <p className="mt-2 text-4xl font-bold text-green-400">
                {completedCount}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Quests completed
              </p>
            </motion.div>

          </div>
        )}

        {/* ================================================== */}
        {/* Loading */}
        {/* ================================================== */}

        {loading && (
          <div className="mt-16 text-center text-gray-400">
            Loading your quests...
          </div>
        )}

        {/* ================================================== */}
        {/* Preset Quests */}
        {/* ================================================== */}

        {!loading && presetQuests.length > 0 && (
          <section className="mt-12">

            <div>
              <p className="text-sm font-medium text-purple-400">
                SYSTEM MISSIONS
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Preset Quests ⚔️
              </h2>

              <p className="mt-2 text-gray-400">
                Complete system missions to earn XP.
              </p>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {presetQuests.map((quest) => {
                const activeQuest =
                  getActiveQuest(quest.id);

                const completed =
                  isCompleted(quest.id);

                const loadingAction =
                  actionLoading === quest.id;

                return (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    activeQuest={activeQuest}
                    completed={completed}
                    loading={loadingAction}
                    onStart={() => startQuest(quest)}
                    onComplete={() =>
                      activeQuest &&
                      completeQuest(activeQuest)
                    }
                    icon={getQuestIcon(quest)}
                  />
                );
              })}

            </div>

          </section>
        )}

        {/* ================================================== */}
        {/* Custom Quests */}
        {/* ================================================== */}

        {!loading && customQuests.length > 0 && (
          <section className="mt-14">

            <div>
              <p className="text-sm font-medium text-fuchsia-400">
                YOUR MISSIONS
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Custom Quests 🎯
              </h2>

              <p className="mt-2 text-gray-400">
                Missions you created for yourself.
              </p>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {customQuests.map((quest) => {
                const activeQuest =
                  getActiveQuest(quest.id);

                const completed =
                  isCompleted(quest.id);

                const loadingAction =
                  actionLoading === quest.id;

                return (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    activeQuest={activeQuest}
                    completed={completed}
                    loading={loadingAction}
                    onStart={() => startQuest(quest)}
                    onComplete={() =>
                      activeQuest &&
                      completeQuest(activeQuest)
                    }
                    icon={getQuestIcon(quest)}
                  />
                );
              })}

            </div>

          </section>
        )}

        {/* ================================================== */}
        {/* Active Quests */}
        {/* ================================================== */}

        {!loading && activeQuests.length > 0 && (
          <section className="mt-14">

            <div>
              <p className="text-sm font-medium text-yellow-400">
                CURRENTLY ACTIVE
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Your Active Missions 🔥
              </h2>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              {activeQuests.map((userQuest) => (
                <motion.div
                  key={userQuest.id}
                  initial={{
                    opacity: 0,
                    y: 20,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="
                    rounded-3xl
                    border border-yellow-500/20
                    bg-yellow-500/5
                    p-6
                    backdrop-blur-xl
                  "
                >

                  <div className="flex items-start justify-between">

                    <div>
                      <p className="text-sm text-yellow-400">
                        IN PROGRESS
                      </p>

                      <h3 className="mt-2 text-xl font-bold">
                        {userQuest.quest.title}
                      </h3>
                    </div>

                    <span className="text-3xl">
                      🔥
                    </span>

                  </div>

                  {userQuest.quest.description && (
                    <p className="mt-3 text-sm text-gray-400">
                      {userQuest.quest.description}
                    </p>
                  )}

                  <div className="mt-5 space-y-2 text-sm">

                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        XP Reward
                      </span>

                      <span className="font-semibold text-purple-400">
                        +{userQuest.quest.xp_reward} XP
                      </span>
                    </div>

                    {userQuest.quest.required_duration_minutes >
                      0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">
                          Required Duration
                        </span>

                        <span className="text-gray-300">
                          {
                            userQuest.quest
                              .required_duration_minutes
                          }{" "}
                          min
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        Started
                      </span>

                      <span className="text-gray-300">
                        {formatDate(
                          userQuest.started_at
                        )}
                      </span>
                    </div>

                  </div>

                  <button
                    onClick={() =>
                      completeQuest(userQuest)
                    }
                    disabled={
                      actionLoading ===
                      userQuest.quest_id
                    }
                    className="
                      mt-6
                      w-full
                      rounded-xl
                      bg-gradient-to-r
                      from-green-600
                      to-emerald-600
                      px-4
                      py-3
                      font-semibold
                      text-white
                      transition
                      hover:opacity-90
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {actionLoading ===
                    userQuest.quest_id
                      ? "Completing..."
                      : "Complete Quest ✓"}
                  </button>

                </motion.div>
              ))}

            </div>

          </section>
        )}

        {/* ================================================== */}
        {/* History */}
        {/* ================================================== */}

        {!loading && history.length > 0 && (
          <section className="mt-14">

            <div>
              <p className="text-sm font-medium text-green-400">
                YOUR ACHIEVEMENTS
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Quest History 🏆
              </h2>
            </div>

            <div className="mt-6 space-y-4">

              {history.map((userQuest) => (
                <motion.div
                  key={userQuest.id}
                  initial={{
                    opacity: 0,
                    x: -15,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  className="
                    flex
                    flex-col
                    justify-between
                    gap-4
                    rounded-2xl
                    border border-green-500/10
                    bg-white/5
                    p-5
                    backdrop-blur-xl
                    md:flex-row
                    md:items-center
                  "
                >

                  <div className="flex items-center gap-4">

                    <div className="text-3xl">
                      {userQuest.status ===
                      "completed"
                        ? "🏆"
                        : "❌"}
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        {userQuest.quest.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {userQuest.status ===
                        "completed"
                          ? `Completed ${formatDate(
                              userQuest.completed_at
                            )}`
                          : "Failed"}
                      </p>
                    </div>

                  </div>

                  <div className="text-left md:text-right">

                    <p className="font-bold text-purple-400">
                      +{userQuest.quest.xp_reward} XP
                    </p>

                    <p className="text-xs text-gray-500">
                      Quest reward
                    </p>

                  </div>

                </motion.div>
              ))}

            </div>

          </section>
        )}

      </section>

      {/* ================================================== */}
      {/* Create Quest Modal */}
      {/* ================================================== */}

      {showCreate && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/70
            px-4
            backdrop-blur-sm
          "
        >

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            className="
              w-full
              max-w-lg
              rounded-3xl
              border
              border-purple-500/20
              bg-[#110b18]
              p-8
              shadow-[0_0_60px_rgba(168,85,247,.2)]
            "
          >

            <div className="flex items-center justify-between">

              <h2 className="text-2xl font-bold">
                Create Quest 🎯
              </h2>

              <button
                onClick={() =>
                  setShowCreate(false)
                }
                className="
                  text-gray-400
                  hover:text-white
                "
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={createQuest}
              className="mt-6 space-y-5"
            >

              {/* Title */}

              <div>
                <label className="text-sm text-gray-300">
                  Quest Title
                </label>

                <input
                  type="text"
                  placeholder="e.g. Read 20 Pages"
                  value={title}
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                  className="
                    mt-2
                    w-full
                    rounded-xl
                    border
                    border-purple-500/20
                    bg-white/5
                    px-4
                    py-3
                    text-white
                    outline-none
                    placeholder:text-gray-500
                    focus:border-purple-500
                  "
                />
              </div>

              {/* Description */}

              <div>
                <label className="text-sm text-gray-300">
                  Description
                </label>

                <textarea
                  placeholder="Describe your mission..."
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  rows={3}
                  className="
                    mt-2
                    w-full
                    resize-none
                    rounded-xl
                    border
                    border-purple-500/20
                    bg-white/5
                    px-4
                    py-3
                    text-white
                    outline-none
                    placeholder:text-gray-500
                    focus:border-purple-500
                  "
                />
              </div>

              {/* Quest Type */}

              <div>
                <label className="text-sm text-gray-300">
                  Quest Type
                </label>

                <select
                  value={questType}
                  onChange={(e) =>
                    setQuestType(
                      e.target.value as
                        | "daily"
                        | "timed"
                        | "custom"
                    )
                  }
                  className="
                    mt-2
                    w-full
                    rounded-xl
                    border
                    border-purple-500/20
                    bg-[#110b18]
                    px-4
                    py-3
                    text-white
                    outline-none
                    focus:border-purple-500
                  "
                >
                  <option value="custom">
                    Custom
                  </option>

                  <option value="daily">
                    Daily
                  </option>

                  <option value="timed">
                    Timed
                  </option>
                </select>
              </div>

              {/* XP */}

              <div>
                <label className="text-sm text-gray-300">
                  XP Reward
                </label>

                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={xpReward}
                  onChange={(e) =>
                    setXpReward(e.target.value)
                  }
                  className="
                    mt-2
                    w-full
                    rounded-xl
                    border
                    border-purple-500/20
                    bg-white/5
                    px-4
                    py-3
                    text-white
                    outline-none
                    focus:border-purple-500
                  "
                />
              </div>

              {/* Duration */}

              <div>
                <label className="text-sm text-gray-300">
                  Required Duration
                  <span className="ml-2 text-gray-500">
                    (minutes)
                  </span>
                </label>

                <input
                  type="number"
                  min="0"
                  max="1440"
                  placeholder="0 for no timer"
                  value={duration}
                  onChange={(e) =>
                    setDuration(e.target.value)
                  }
                  className="
                    mt-2
                    w-full
                    rounded-xl
                    border
                    border-purple-500/20
                    bg-white/5
                    px-4
                    py-3
                    text-white
                    outline-none
                    placeholder:text-gray-500
                    focus:border-purple-500
                  "
                />
              </div>

              {/* Buttons */}

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={() =>
                    setShowCreate(false)
                  }
                  className="
                    flex-1
                    rounded-xl
                    border
                    border-purple-500/20
                    bg-white/5
                    py-3
                    text-gray-300
                    transition
                    hover:bg-white/10
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="
                    flex-1
                    rounded-xl
                    bg-gradient-to-r
                    from-purple-600
                    to-fuchsia-600
                    py-3
                    font-semibold
                    text-white
                    transition
                    hover:opacity-90
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  {creating
                    ? "Creating..."
                    : "Create Quest"}
                </button>

              </div>

            </form>

          </motion.div>

        </div>
      )}

    </main>
  );
}

// ============================================================
// Quest Card
// ============================================================

function QuestCard({
  quest,
  activeQuest,
  completed,
  loading,
  onStart,
  onComplete,
  icon,
}: {
  quest: Quest;
  activeQuest?: UserQuest;
  completed: boolean;
  loading: boolean;
  onStart: () => void;
  onComplete: () => void;
  icon: string;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      whileHover={{
        y: -5,
      }}
      className="
        rounded-3xl
        border
        border-purple-500/10
        bg-white/5
        p-6
        backdrop-blur-xl
        transition
        hover:border-purple-500/30
      "
    >

      {/* Top */}

      <div className="flex items-start justify-between">

        <div className="text-4xl">
          {icon}
        </div>

        <div
          className="
            rounded-full
            bg-purple-500/10
            px-3
            py-1
            text-xs
            font-semibold
            text-purple-300
          "
        >
          +{quest.xp_reward} XP
        </div>

      </div>

      {/* Title */}

      <h3 className="mt-5 text-xl font-bold">
        {quest.title}
      </h3>

      {/* Description */}

      {quest.description && (
        <p className="mt-2 text-sm leading-6 text-gray-400">
          {quest.description}
        </p>
      )}

      {/* Details */}

      <div className="mt-5 space-y-2 text-sm">

        <div className="flex justify-between">
          <span className="text-gray-500">
            Type
          </span>

          <span className="capitalize text-gray-300">
            {quest.quest_type}
          </span>
        </div>

        {quest.required_duration_minutes > 0 && (
          <div className="flex justify-between">
            <span className="text-gray-500">
              Duration
            </span>

            <span className="text-gray-300">
              {quest.required_duration_minutes} min
            </span>
          </div>
        )}

      </div>

      {/* Action */}

      {completed ? (
        <div
          className="
            mt-6
            w-full
            rounded-xl
            bg-green-500/10
            px-4
            py-3
            text-center
            text-sm
            font-semibold
            text-green-400
          "
        >
          ✓ Quest Completed
        </div>
      ) : activeQuest ? (
        <button
          onClick={onComplete}
          disabled={loading}
          className="
            mt-6
            w-full
            rounded-xl
            bg-gradient-to-r
            from-green-600
            to-emerald-600
            px-4
            py-3
            font-semibold
            text-white
            transition
            hover:opacity-90
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {loading
            ? "Completing..."
            : "Complete Quest ✓"}
        </button>
      ) : (
        <button
          onClick={onStart}
          disabled={loading}
          className="
            mt-6
            w-full
            rounded-xl
            bg-gradient-to-r
            from-purple-600
            to-fuchsia-600
            px-4
            py-3
            font-semibold
            text-white
            transition
            hover:opacity-90
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {loading
            ? "Starting..."
            : "Start Quest ⚔️"}
        </button>
      )}

    </motion.div>
  );
}