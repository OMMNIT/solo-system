import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import apiClient from "@/api/axios";

interface User {
  id: number;
  full_name: string;
  email: string;
  avatar: string;
  character_title: string;
  created_at: string;
}

interface UserProgress {
  user_id: number;
  xp: number;
  level: number;
  streak: number;
  last_workout_date: string | null;
}

interface Workout {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  workout_date: string;
  duration_minutes: number | null;
  completed: boolean;
  created_at: string;
}

interface Quest {
  id: number;
  creator_id: number | null;
  title: string;
  description: string | null;
  quest_type: string;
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

interface ProfileUpdateRequest {
  full_name: string;
  avatar: string;
  character_title: string;
}

/* ============================================================
   BRANDING
   ============================================================ */

const BRAND_LOGO = "/New folder/solo-system-assets/solo-logo-text.png";
const BRAND_ICON = "/New folder/solo-system-assets/solo-logo-icon.png";

/* ============================================================
   AVATARS
   ============================================================ */

interface AvatarOption {
  id: string;
  name: string;
  src: string;
}

const AVATARS: AvatarOption[] = [
  {
    id: "warrior",
    name: "Warrior",
    src: "/New folder/solo-system-assets/avatars/warrior.png",
  },
  {
    id: "mage",
    name: "Mage",
    src: "/New folder/solo-system-assets/avatars/mage.png",
  },
  {
    id: "assassin",
    name: "Assassin",
    src: "/New folder/solo-system-assets/avatars/assassin.png",
  },
  {
    id: "shadow",
    name: "Shadow",
    src: "/New folder/solo-system-assets/avatars/shadow.png",
  },
  {
    id: "paladin",
    name: "Paladin",
    src: "/New folder/solo-system-assets/avatars/paladin.png",
  },
  {
    id: "berserker",
    name: "Berserker",
    src: "/New folder/solo-system-assets/avatars/berserker.png",
  },
  {
    id: "monk",
    name: "Monk",
    src: "/New folder/solo-system-assets/avatars/monk.png",
  },
  {
    id: "necromancer",
    name: "Necromancer",
    src: "/New folder/solo-system-assets/avatars/necromancer.png",
  },
  {
    id: "ranger",
    name: "Ranger",
    src: "/New folder/solo-system-assets/avatars/ranger.png",
  },
  {
    id: "cyber-knight",
    name: "Cyber Knight",
    src: "/New folder/solo-system-assets/avatars/cyber-knight.png",
  },
  {
    id: "lone-king",
    name: "Lone King",
    src: "/New folder/solo-system-assets/avatars/lone-king.png",
  },
  {
    id: "dragon-slayer",
    name: "Dragon Slayer",
    src: "/New folder/solo-system-assets/avatars/dragon-slayer.png",
  },
];

/* ============================================================
   CHARACTER TITLES
   ============================================================ */

const CHARACTER_TITLES = [
  "Adventurer",
  "Warrior",
  "Mage",
  "Shadow Hunter",
  "Knight",
  "Dragon Slayer",
  "Legend",
  "Champion",
  "Solo Master",
];

/* ============================================================
   AVATAR HELPERS
   ============================================================ */

function getAvatarOption(avatar: string | null | undefined) {
  if (!avatar) {
    return null;
  }

  return AVATARS.find((item) => item.id === avatar) ?? null;
}

function isLegacyEmojiAvatar(avatar: string | null | undefined) {
  if (!avatar) {
    return false;
  }

  return !getAvatarOption(avatar);
}

/* ============================================================
   PROFILE PAGE
   ============================================================ */

export default function ProfilePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [questHistory, setQuestHistory] = useState<UserQuest[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ============================================================
     EDIT CHARACTER
     ============================================================ */

  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAvatar, setEditAvatar] = useState("warrior");
  const [editTitle, setEditTitle] = useState("Adventurer");

  const [savingProfile, setSavingProfile] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  /* ============================================================
     LOAD PROFILE
     ============================================================ */

  useEffect(() => {
    const fetchProfileData = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [
          userResponse,
          progressResponse,
          workoutsResponse,
          questHistoryResponse,
        ] = await Promise.all([
          apiClient.get<User>("/auth/me"),
          apiClient.get<UserProgress>("/progress/me"),
          apiClient.get<Workout[]>("/workouts"),
          apiClient.get<UserQuest[]>("/quests/history"),
        ]);

        setUser(userResponse.data);
        setProgress(progressResponse.data);
        setWorkouts(workoutsResponse.data);
        setQuestHistory(questHistoryResponse.data);

        localStorage.setItem(
          "user",
          JSON.stringify(userResponse.data),
        );
      } catch (err: any) {
        console.error("Failed to load profile:", err);

        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail ||
            "Unable to load your profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [navigate]);

  /* ============================================================
     CALCULATIONS
     ============================================================ */

  const completedWorkouts = useMemo(() => {
    return workouts.filter(
      (workout) => workout.completed,
    ).length;
  }, [workouts]);

  const completedQuests = useMemo(() => {
    return questHistory.filter(
      (quest) => quest.status === "completed",
    ).length;
  }, [questHistory]);

  const activeQuests = useMemo(() => {
    return questHistory.filter(
      (quest) => quest.status === "in_progress",
    ).length;
  }, [questHistory]);

  const xpIntoCurrentLevel = progress
    ? progress.xp % 100
    : 0;

  const xpProgressPercentage = xpIntoCurrentLevel;

  const xpToNextLevel = progress
    ? 100 - xpIntoCurrentLevel
    : 100;

  /* ============================================================
     OPEN EDIT CHARACTER
     ============================================================ */

  const openEditCharacter = () => {
    if (!user) {
      return;
    }

    setEditName(user.full_name);

    const savedAvatar = getAvatarOption(user.avatar);

    if (savedAvatar) {
      setEditAvatar(savedAvatar.id);
    } else {
      setEditAvatar("warrior");
    }

    setEditTitle(
      user.character_title || "Adventurer",
    );

    setSaveError("");
    setSaveSuccess("");

    setShowEditModal(true);
  };

  /* ============================================================
     SAVE CHARACTER
     ============================================================ */

  const handleSaveCharacter = async () => {
    if (!user) {
      return;
    }

    if (!editName.trim()) {
      setSaveError(
        "Character name cannot be empty.",
      );
      return;
    }

    if (!editTitle.trim()) {
      setSaveError(
        "Character title cannot be empty.",
      );
      return;
    }

    try {
      setSavingProfile(true);
      setSaveError("");
      setSaveSuccess("");

      const payload: ProfileUpdateRequest = {
        full_name: editName.trim(),
        avatar: editAvatar,
        character_title: editTitle.trim(),
      };

      const response = await apiClient.put<User>(
        "/profile/me",
        payload,
      );

      const updatedUser = response.data;

      setUser(updatedUser);

      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser),
      );

      setSaveSuccess(
        "Character updated successfully!",
      );

      setTimeout(() => {
        setShowEditModal(false);
        setSaveSuccess("");
      }, 700);
    } catch (err: any) {
      console.error(
        "Failed to update character:",
        err,
      );

      if (err.response?.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login");
        return;
      }

      setSaveError(
        err.response?.data?.detail ||
          "Unable to update your character.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  /* ============================================================
     LOADING
     ============================================================ */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#08050d] text-white">
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <img
              src={BRAND_ICON}
              alt="Solo System"
              className="mx-auto h-20 w-20 object-contain"
            />

            <p className="mt-4 text-gray-400">
              Loading your character...
            </p>
          </div>
        </div>
      </main>
    );
  }

  /* ============================================================
     ERROR
     ============================================================ */

  if (!user || !progress) {
    return (
      <main className="min-h-screen bg-[#08050d] text-white">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="text-center">
            <div className="text-5xl">⚠️</div>

            <h1 className="mt-5 text-2xl font-bold">
              Unable to load your profile
            </h1>

            <p className="mt-3 text-gray-400">
              {error || "Something went wrong."}
            </p>

            <button
              onClick={() => navigate("/dashboard")}
              className="mt-6 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-500"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </main>
    );
  }

  const currentAvatar = getAvatarOption(user.avatar);

  /* ============================================================
     PROFILE
     ============================================================ */

  return (
    <main className="min-h-screen bg-[#08050d] text-white">
      {/* ========================================================
          BACKGROUND EFFECTS
      ======================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[220px]" />

        <div className="absolute bottom-[-250px] left-[-150px] h-[500px] w-[500px] rounded-full bg-fuchsia-600/10 blur-[220px]" />

        <div className="absolute right-[-200px] top-[300px] h-[450px] w-[450px] rounded-full bg-violet-600/10 blur-[200px]" />
      </div>

      {/* ========================================================
          NAVBAR
      ======================================================== */}

      <nav className="relative z-10 border-b border-purple-500/10 bg-white/5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-8">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="transition hover:opacity-80"
          >
            <img
              src={BRAND_LOGO}
              alt="Solo System"
              className="h-10 w-auto object-contain"
            />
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

      {/* ========================================================
          MAIN CONTENT
      ======================================================== */}

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10 md:px-8 md:py-14">
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center text-sm text-red-400">
            {error}
          </div>
        )}

        {/* ======================================================
            HEADER
        ====================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-sm font-semibold tracking-widest text-purple-400">
            YOUR CHARACTER
          </p>

          <h1 className="mt-2 text-4xl font-bold md:text-5xl">
            Profile
          </h1>

          <p className="mt-3 text-gray-400">
            Your Solo System character, progress and achievements.
          </p>
        </motion.div>

        {/* ======================================================
            CHARACTER CARD
        ====================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="
            mt-10
            overflow-hidden
            rounded-3xl
            border
            border-purple-500/20
            bg-white/5
            backdrop-blur-2xl
            shadow-[0_0_80px_rgba(168,85,247,0.10)]
          "
        >
          <div className="grid lg:grid-cols-[280px_1fr]">
            {/* ==================================================
                AVATAR SECTION
            ================================================== */}

            <div className="flex flex-col items-center justify-center border-b border-purple-500/10 p-10 lg:border-b-0 lg:border-r">
              <div className="relative">
                <div className="absolute inset-[-12px] rounded-full bg-purple-600/20 blur-2xl" />

                <div
                  className="
                    relative
                    flex
                    h-40
                    w-40
                    items-center
                    justify-center
                    overflow-hidden
                    rounded-full
                    border-2
                    border-purple-500/40
                    bg-gradient-to-br
                    from-purple-600
                    to-fuchsia-600
                    shadow-[0_0_45px_rgba(168,85,247,0.45)]
                  "
                >
                  {currentAvatar ? (
                    <img
                      src={currentAvatar.src}
                      alt={currentAvatar.name}
                      className="h-full w-full object-cover"
                    />
                  ) : isLegacyEmojiAvatar(user.avatar) ? (
                    <span className="text-6xl">
                      {user.avatar}
                    </span>
                  ) : (
                    <img
                      src={BRAND_ICON}
                      alt="Solo System"
                      className="h-20 w-20 object-contain"
                    />
                  )}
                </div>

                <div
                  className="
                    absolute
                    bottom-1
                    right-1
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border-4
                    border-[#100a18]
                    bg-green-500
                    text-lg
                  "
                >
                  ✓
                </div>
              </div>

              <h2 className="mt-6 text-2xl font-bold">
                {user.full_name}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {user.email}
              </p>

              <div className="mt-5 flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-5 py-2 text-sm font-semibold text-purple-300">
                {currentAvatar ? (
                  <img
                    src={currentAvatar.src}
                    alt=""
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span>{user.avatar}</span>
                )}

                <span>
                  Level {progress.level}{" "}
                  {user.character_title}
                </span>
              </div>

              <button
                type="button"
                onClick={openEditCharacter}
                className="
                  mt-5
                  rounded-xl
                  border border-purple-500/20
                  bg-white/5
                  px-5
                  py-2
                  text-sm
                  text-gray-300
                  transition
                  hover:border-purple-500/40
                  hover:bg-purple-500/10
                  hover:text-white
                "
              >
                ✏️ Edit Character
              </button>
            </div>

            {/* ==================================================
                STATS SECTION
            ================================================== */}

            <div className="p-8 md:p-10">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    CURRENT LEVEL
                  </p>

                  <div className="mt-2 flex items-end gap-3">
                    <span className="text-5xl font-bold text-purple-400">
                      {progress.level}
                    </span>

                    <span className="mb-2 text-gray-500">
                      Level
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-purple-500/10 bg-purple-500/5 px-5 py-4">
                  <p className="text-xs uppercase tracking-wider text-gray-500">
                    Total XP
                  </p>

                  <p className="mt-1 text-2xl font-bold text-purple-300">
                    {progress.xp} XP
                  </p>
                </div>
              </div>

              {/* XP BAR */}

              <div className="mt-8">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">
                    Progress to Level {progress.level + 1}
                  </span>

                  <span className="font-semibold text-purple-300">
                    {xpIntoCurrentLevel} / 100 XP
                  </span>
                </div>

                <div className="mt-3 h-4 overflow-hidden rounded-full bg-gray-800">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${xpProgressPercentage}%`,
                    }}
                    transition={{
                      duration: 1,
                      ease: "easeOut",
                    }}
                    className="
                      h-full
                      rounded-full
                      bg-gradient-to-r
                      from-purple-600
                      to-fuchsia-500
                      shadow-[0_0_20px_rgba(168,85,247,0.5)]
                    "
                  />
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  {xpToNextLevel} XP needed for the next level.
                </p>
              </div>

              {/* CHARACTER STATS */}

              <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <ProfileStat
                  icon="🔥"
                  label="Streak"
                  value={`${progress.streak} days`}
                />

                <ProfileStat
                  icon="🏋️"
                  label="Workouts"
                  value={String(completedWorkouts)}
                />

                <ProfileStat
                  icon="⚔️"
                  label="Quests"
                  value={String(completedQuests)}
                />

                <ProfileStat
                  icon="🎯"
                  label="Active Quests"
                  value={String(activeQuests)}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* ======================================================
            CHARACTER INFORMATION
        ====================================================== */}

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* PERSONAL INFORMATION */}

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="
              rounded-3xl
              border
              border-purple-500/10
              bg-white/5
              p-7
              backdrop-blur-xl
            "
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold tracking-widest text-purple-400">
                  CHARACTER
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Personal Information
                </h2>
              </div>

              {currentAvatar ? (
                <img
                  src={currentAvatar.src}
                  alt={currentAvatar.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : (
                <span className="text-3xl">
                  {user.avatar}
                </span>
              )}
            </div>

            <div className="mt-7 space-y-4">
              <InfoRow
                label="Character Name"
                value={user.full_name}
              />

              <InfoRow
                label="Email"
                value={user.email}
              />

              <InfoRow
                label="Character Title"
                value={user.character_title}
              />

              <InfoRow
                label="Current Level"
                value={`Level ${progress.level}`}
              />

              <InfoRow
                label="Total Experience"
                value={`${progress.xp} XP`}
              />

              <InfoRow
                label="Current Streak"
                value={`${progress.streak} days`}
              />
            </div>
          </motion.div>

          {/* JOURNEY INFORMATION */}

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="
              rounded-3xl
              border
              border-purple-500/10
              bg-white/5
              p-7
              backdrop-blur-xl
            "
          >
            <p className="text-sm font-semibold tracking-widest text-purple-400">
              YOUR JOURNEY
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Solo Statistics
            </h2>

            <div className="mt-7 space-y-5">
              <JourneyRow
                icon="🏋️"
                title="Completed Workouts"
                value={completedWorkouts}
              />

              <JourneyRow
                icon="⚔️"
                title="Completed Quests"
                value={completedQuests}
              />

              <JourneyRow
                icon="🎯"
                title="Active Quests"
                value={activeQuests}
              />

              <JourneyRow
                icon="⭐"
                title="Experience Earned"
                value={progress.xp}
              />
            </div>
          </motion.div>
        </div>

        {/* ======================================================
            CUSTOMIZATION INFORMATION
        ====================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="
            mt-6
            rounded-3xl
            border
            border-dashed
            border-purple-500/20
            bg-purple-500/5
            p-7
          "
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-widest text-purple-400">
                CHARACTER CUSTOMIZATION
              </p>

              <h2 className="mt-2 text-xl font-bold">
                Build your character
              </h2>

              <p className="mt-2 max-w-2xl text-sm text-gray-400">
                Choose your character name, avatar and title.
                More advanced customization can be added later.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {AVATARS.slice(0, 4).map((avatar) => (
                <img
                  key={avatar.id}
                  src={avatar.src}
                  alt={avatar.name}
                  className="h-12 w-12 rounded-xl border border-purple-500/20 object-cover"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ========================================================
          EDIT CHARACTER MODAL
      ======================================================== */}

      {showEditModal && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            overflow-y-auto
            bg-black/70
            px-5
            py-10
            backdrop-blur-md
          "
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowEditModal(false);
            }
          }}
        >
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            transition={{ duration: 0.25 }}
            className="
              w-full
              max-w-2xl
              rounded-3xl
              border
              border-purple-500/20
              bg-[#120b1b]
              p-7
              shadow-[0_0_80px_rgba(168,85,247,0.25)]
            "
          >
            {/* ==================================================
                MODAL HEADER
            ================================================== */}

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold tracking-widest text-purple-400">
                  CHARACTER
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  Edit Character
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-full
                  bg-white/5
                  text-gray-400
                  transition
                  hover:bg-white/10
                  hover:text-white
                "
              >
                ✕
              </button>
            </div>

            {/* ==================================================
                CHARACTER PREVIEW
            ================================================== */}

            <div className="mt-7 flex flex-col items-center">
              <div
                className="
                  relative
                  flex
                  h-32
                  w-32
                  items-center
                  justify-center
                  overflow-hidden
                  rounded-full
                  border-2
                  border-purple-500/40
                  bg-gradient-to-br
                  from-purple-600
                  to-fuchsia-600
                  shadow-[0_0_45px_rgba(168,85,247,0.35)]
                "
              >
                {getAvatarOption(editAvatar) ? (
                  <img
                    src={getAvatarOption(editAvatar)!.src}
                    alt={getAvatarOption(editAvatar)!.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={BRAND_ICON}
                    alt="Solo System"
                    className="h-16 w-16 object-contain"
                  />
                )}
              </div>

              <p className="mt-3 text-sm text-gray-500">
                {getAvatarOption(editAvatar)?.name ||
                  "Choose an avatar"}
              </p>
            </div>

            {/* ==================================================
                NAME
            ================================================== */}

            <div className="mt-7">
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Character Name
              </label>

              <input
                type="text"
                value={editName}
                onChange={(event) =>
                  setEditName(event.target.value)
                }
                maxLength={100}
                className="
                  w-full
                  rounded-2xl
                  border
                  border-purple-500/20
                  bg-white/5
                  px-5
                  py-4
                  text-white
                  outline-none
                  transition
                  placeholder:text-gray-500
                  focus:border-purple-500
                  focus:ring-2
                  focus:ring-purple-500/30
                "
                placeholder="Enter character name"
              />
            </div>

            {/* ==================================================
                AVATAR
            ================================================== */}

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-300">
                  Choose Avatar
                </label>

                <span className="text-xs text-gray-500">
                  {AVATARS.length} available
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {AVATARS.map((avatar) => {
                  const selected =
                    editAvatar === avatar.id;

                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() =>
                        setEditAvatar(avatar.id)
                      }
                      className={`
                        group
                        relative
                        overflow-hidden
                        rounded-2xl
                        border
                        transition
                        ${
                          selected
                            ? "border-purple-500 bg-purple-500/20 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                            : "border-white/10 bg-white/5 hover:border-purple-500/40 hover:bg-purple-500/10"
                        }
                      `}
                    >
                      <div className="aspect-square w-full">
                        <img
                          src={avatar.src}
                          alt={avatar.name}
                          className="
                            h-full
                            w-full
                            object-cover
                            transition
                            duration-300
                            group-hover:scale-105
                          "
                        />
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 bg-black/65 px-1 py-1.5 text-center">
                        <span className="text-[10px] font-medium text-white">
                          {avatar.name}
                        </span>
                      </div>

                      {selected && (
                        <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white shadow-lg">
                          ✓
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ==================================================
                TITLE
            ================================================== */}

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Character Title
              </label>

              <select
                value={editTitle}
                onChange={(event) =>
                  setEditTitle(event.target.value)
                }
                className="
                  w-full
                  rounded-2xl
                  border
                  border-purple-500/20
                  bg-[#1a1025]
                  px-5
                  py-4
                  text-white
                  outline-none
                  transition
                  focus:border-purple-500
                  focus:ring-2
                  focus:ring-purple-500/30
                "
              >
                {CHARACTER_TITLES.map((title) => (
                  <option
                    key={title}
                    value={title}
                    className="bg-[#1a1025]"
                  >
                    {title}
                  </option>
                ))}
              </select>
            </div>

            {/* ==================================================
                ERRORS
            ================================================== */}

            {saveError && (
              <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-sm text-red-400">
                {saveError}
              </div>
            )}

            {/* ==================================================
                SUCCESS
            ================================================== */}

            {saveSuccess && (
              <div className="mt-5 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-center text-sm text-green-400">
                {saveSuccess}
              </div>
            )}

            {/* ==================================================
                BUTTONS
            ================================================== */}

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={savingProfile}
                onClick={() =>
                  setShowEditModal(false)
                }
                className="
                  flex-1
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/5
                  py-3
                  font-semibold
                  text-gray-300
                  transition
                  hover:bg-white/10
                  hover:text-white
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={savingProfile}
                onClick={handleSaveCharacter}
                className="
                  flex-1
                  rounded-2xl
                  bg-gradient-to-r
                  from-purple-600
                  to-fuchsia-600
                  py-3
                  font-semibold
                  text-white
                  shadow-[0_0_25px_rgba(168,85,247,0.3)]
                  transition
                  hover:scale-[1.02]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                {savingProfile
                  ? "Saving..."
                  : "Save Character"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
}

/* ============================================================
   PROFILE STAT
   ============================================================ */

function ProfileStat({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="
        rounded-2xl
        border
        border-purple-500/10
        bg-black/10
        p-5
        transition
        hover:border-purple-500/20
      "
    >
      <div className="text-2xl">
        {icon}
      </div>

      <p className="mt-3 text-sm text-gray-500">
        {label}
      </p>

      <p className="mt-1 text-xl font-bold text-white">
        {value}
      </p>
    </motion.div>
  );
}

/* ============================================================
   INFO ROW
   ============================================================ */

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4 last:border-0 last:pb-0">
      <span className="text-sm text-gray-500">
        {label}
      </span>

      <span className="text-right text-sm font-medium text-gray-200">
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   JOURNEY ROW
   ============================================================ */

function JourneyRow({
  icon,
  title,
  value,
}: {
  icon: string;
  title: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-purple-500/10 bg-white/5 p-4">
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-xl">
          {icon}
        </div>

        <span className="text-sm text-gray-300">
          {title}
        </span>
      </div>

      <span className="text-lg font-bold text-purple-300">
        {value}
      </span>
    </div>
  );
}
