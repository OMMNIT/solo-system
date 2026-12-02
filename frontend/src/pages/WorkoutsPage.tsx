import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import apiClient from "@/api/axios";

interface Workout {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  workout_date: string;
  duration_minutes: number | null;
  completed: boolean;
  started_at: string | null;
  created_at: string;
}

export default function WorkoutsPage() {
  const navigate = useNavigate();

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create modal
  const [showCreate, setShowCreate] = useState(false);

  // Edit modal
  const [showEdit, setShowEdit] = useState(false);
  const [editingWorkout, setEditingWorkout] =
    useState<Workout | null>(null);

  // Form fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [workoutDate, setWorkoutDate] = useState("");
  const [duration, setDuration] = useState("");
  const [completed, setCompleted] = useState(false);

  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Workout timer state
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [startingWorkoutId, setStartingWorkoutId] = useState<number | null>(null);

  const token = localStorage.getItem("access_token");

  // --------------------------------------------------
  // Statistics
  // --------------------------------------------------

  const totalWorkouts = workouts.length;

  const completedWorkouts = workouts.filter(
    (workout) => workout.completed
  ).length;

  const totalMinutes = workouts.reduce(
    (total, workout) =>
      total + (workout.duration_minutes || 0),
    0
  );

  // --------------------------------------------------
  // Fetch workouts
  // --------------------------------------------------

  const fetchWorkouts = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get<Workout[]>("/workouts");
      setWorkouts(response.data);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Unable to load workouts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, []);

  // --------------------------------------------------
  // Workout Timer
  // --------------------------------------------------

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  // --------------------------------------------------
  // Workout Timer Helpers
  // --------------------------------------------------

  const getRemainingSeconds = (workout: Workout): number => {
    if (!workout.started_at || !workout.duration_minutes) {
      return 0;
    }

    const startedAt = new Date(workout.started_at).getTime();
    const requiredSeconds = workout.duration_minutes * 60;
    const elapsedSeconds = Math.floor(
      (currentTime - startedAt) / 1000
    );

    return Math.max(0, requiredSeconds - elapsedSeconds);
  };

  const formatRemainingTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // --------------------------------------------------
  // Open Create Modal
  // --------------------------------------------------

  const openCreateModal = () => {
    setError("");

    setName("");
    setDescription("");
    setWorkoutDate("");
    setDuration("");
    setCompleted(false);

    setShowCreate(true);
  };

  // --------------------------------------------------
  // Create Workout
  // --------------------------------------------------

  const handleCreateWorkout = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter a workout name.");
      return;
    }

    if (!workoutDate) {
      setError("Please select a workout date.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setCreating(true);
      setError("");

      const response = await apiClient.post<Workout>("/workouts", {
        name: name.trim(),
        description: description.trim() || null,
        workout_date: workoutDate,
        duration_minutes: duration
          ? Number(duration)
          : null,
      });

      const newWorkout = response.data;

      setWorkouts((current) => [
        newWorkout,
        ...current,
      ]);

      setName("");
      setDescription("");
      setWorkoutDate("");
      setDuration("");
      setCompleted(false);

      setShowCreate(false);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to create workout."
      );
    } finally {
      setCreating(false);
    }
  };

  // --------------------------------------------------
  // Open Edit Modal
  // --------------------------------------------------

  const openEditModal = (workout: Workout) => {
    setError("");

    setEditingWorkout(workout);

    setName(workout.name);
    setDescription(workout.description || "");
    setWorkoutDate(workout.workout_date);

    setDuration(
      workout.duration_minutes
        ? String(workout.duration_minutes)
        : ""
    );

    setCompleted(workout.completed);

    setShowEdit(true);
  };

  // --------------------------------------------------
  // Update Workout
  // --------------------------------------------------

  const handleUpdateWorkout = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!editingWorkout) {
      return;
    }

    if (!name.trim()) {
      setError("Please enter a workout name.");
      return;
    }

    if (!workoutDate) {
      setError("Please select a workout date.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setUpdating(true);
      setError("");

      const response = await apiClient.patch<Workout>(
        `/workouts/${editingWorkout.id}`,
        {
          name: name.trim(),
          description: description.trim() || null,
          workout_date: workoutDate,
          duration_minutes: duration
            ? Number(duration)
            : null,
          completed: completed,
        }
      );

      const updatedWorkout = response.data;

      setWorkouts((current) =>
        current.map((workout) =>
          workout.id === updatedWorkout.id
            ? updatedWorkout
            : workout
        )
      );

      setEditingWorkout(null);

      setName("");
      setDescription("");
      setWorkoutDate("");
      setDuration("");
      setCompleted(false);

      setShowEdit(false);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to update workout."
      );
    } finally {
      setUpdating(false);
    }
  };

  // --------------------------------------------------
  // Start Workout
  // --------------------------------------------------

  const startWorkout = async (workout: Workout) => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (workout.completed || workout.started_at) {
      return;
    }

    try {
      setError("");
      setStartingWorkoutId(workout.id);

      const response = await apiClient.post<Workout>(
        `/workouts/${workout.id}/start`
      );

      const startedWorkout = response.data;

      setWorkouts((current) =>
        current.map((item) =>
          item.id === startedWorkout.id
            ? startedWorkout
            : item
        )
      );
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Unable to start workout."
      );
    } finally {
      setStartingWorkoutId(null);
    }
  };

  // --------------------------------------------------
  // Toggle Completed
  // --------------------------------------------------

  const toggleCompleted = async (workout: Workout) => {
    if (!token) {
      navigate("/login");
      return;
    }

    // Allow an already completed workout to be marked incomplete.
    if (workout.completed) {
      try {
        setError("");

        const response = await apiClient.patch<Workout>(
          `/workouts/${workout.id}`,
          {
            completed: false,
          }
        );

        const updatedWorkout = response.data;

        setWorkouts((current) =>
          current.map((item) =>
            item.id === updatedWorkout.id
              ? updatedWorkout
              : item
          )
        );
      } catch (err: any) {
        console.error(err);
        setError(
          err.response?.data?.detail ||
            "Unable to update workout."
        );
      }

      return;
    }

    // A workout must be started before it can be completed.
    if (!workout.started_at) {
      setError(
        "Please start the workout before completing it."
      );
      return;
    }

    // Frontend guard for a better user experience.
    // The backend independently enforces the same rule.
    const remainingSeconds = getRemainingSeconds(workout);

    if (remainingSeconds > 0) {
      setError(
        `Workout is still in progress. ${formatRemainingTime(
          remainingSeconds
        )} remaining.`
      );
      return;
    }

    try {
      setError("");

      const response = await apiClient.patch<Workout>(
        `/workouts/${workout.id}`,
        {
          completed: true,
        }
      );

      const updatedWorkout = response.data;

      setWorkouts((current) =>
        current.map((item) =>
          item.id === updatedWorkout.id
            ? updatedWorkout
            : item
        )
      );
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Unable to complete workout."
      );
    }
  };

  // --------------------------------------------------
  // Delete Workout
  // --------------------------------------------------

  const deleteWorkout = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this workout?"
    );

    if (!confirmed) {
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setError("");

      await apiClient.delete(`/workouts/${id}`);

      setWorkouts((current) =>
        current.filter(
          (workout) => workout.id !== id
        )
      );
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Unable to delete workout."
      );
    }
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[#08050d] text-white">

      {/* Navbar */}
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

      {/* Content */}
      <section className="mx-auto max-w-7xl px-8 py-12">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

            <div>
              <p className="text-sm font-medium text-purple-400">
                YOUR FITNESS JOURNEY
              </p>

              <h1 className="mt-2 text-4xl font-bold">
                Workouts 🏋️
              </h1>

              <p className="mt-3 text-gray-400">
                Track your workouts and build your streak.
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
              + Add Workout
            </button>

          </div>
        </motion.div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-12 text-center text-gray-400">
            Loading your workouts...
          </div>
        )}

        {/* Workout Stats */}
        {!loading && workouts.length > 0 && (
          <div className="mt-10 grid gap-6 md:grid-cols-3">

            {/* Total Workouts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              className="
                rounded-2xl
                border border-purple-500/10
                bg-white/5
                p-6
                backdrop-blur-xl
                transition
                hover:border-purple-500/30
              "
            >
              <p className="text-sm text-gray-400">
                Total Workouts
              </p>

              <p className="mt-2 text-4xl font-bold text-purple-400">
                {totalWorkouts}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Workouts logged
              </p>
            </motion.div>

            {/* Completed */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              whileHover={{ y: -4 }}
              className="
                rounded-2xl
                border border-green-500/10
                bg-white/5
                p-6
                backdrop-blur-xl
                transition
                hover:border-green-500/30
              "
            >
              <p className="text-sm text-gray-400">
                Completed
              </p>

              <p className="mt-2 text-4xl font-bold text-green-400">
                {completedWorkouts}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Workouts completed
              </p>
            </motion.div>

            {/* Total Time */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ y: -4 }}
              className="
                rounded-2xl
                border border-fuchsia-500/10
                bg-white/5
                p-6
                backdrop-blur-xl
                transition
                hover:border-fuchsia-500/30
              "
            >
              <p className="text-sm text-gray-400">
                Total Time
              </p>

              <p className="mt-2 text-4xl font-bold text-fuchsia-400">
                {totalMinutes}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Minutes trained
              </p>
            </motion.div>

          </div>
        )}

        {/* Empty State */}
        {!loading && workouts.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="
              mt-12
              rounded-3xl
              border border-purple-500/10
              bg-white/5
              p-12
              text-center
              backdrop-blur-xl
            "
          >
            <div className="text-6xl">
              🏋️
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              No workouts yet
            </h2>

            <p className="mt-2 text-gray-400">
              Start your fitness journey by creating
              your first workout.
            </p>

            <button
              onClick={openCreateModal}
              className="
                mt-6
                rounded-xl
                bg-purple-600
                px-6
                py-3
                font-semibold
                transition
                hover:bg-purple-500
              "
            >
              Create First Workout
            </button>
          </motion.div>
        )}

        {/* Workout Cards */}
        {!loading && workouts.length > 0 && (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {workouts.map((workout) => (
              <motion.div
                key={workout.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -5 }}
                className="
                  rounded-3xl
                  border border-purple-500/10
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
                    {workout.completed
                      ? "✅"
                      : "🏋️"}
                  </div>

                  <div className="flex gap-4">

                    <button
                      onClick={() =>
                        openEditModal(workout)
                      }
                      className="
                        text-sm
                        text-purple-400
                        transition
                        hover:text-purple-300
                      "
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        deleteWorkout(workout.id)
                      }
                      className="
                        text-sm
                        text-red-400
                        transition
                        hover:text-red-300
                      "
                    >
                      Delete
                    </button>

                  </div>

                </div>

                {/* Name */}
                <h2 className="mt-5 text-xl font-bold">
                  {workout.name}
                </h2>

                {/* Description */}
                {workout.description && (
                  <p className="mt-2 text-sm text-gray-400">
                    {workout.description}
                  </p>
                )}

                {/* Details */}
                <div className="mt-5 space-y-2 text-sm">

                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Date
                    </span>

                    <span className="text-gray-300">
                      {workout.workout_date}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Duration
                    </span>

                    <span className="text-gray-300">
                      {workout.duration_minutes
                        ? `${workout.duration_minutes} min`
                        : "Not specified"}
                    </span>
                  </div>

                </div>

                {/* ================================================== */}
                {/* WORKOUT TIMER / ACTION */}
                {/* ================================================== */}

                {!workout.completed && (
                  <>
                    {/* Not started */}
                    {!workout.started_at && (
                      <button
                        type="button"
                        onClick={() => startWorkout(workout)}
                        disabled={startingWorkoutId === workout.id}
                        className="
                          mt-6
                          w-full
                          rounded-xl
                          bg-gradient-to-r
                          from-purple-600
                          to-fuchsia-600
                          px-4
                          py-3
                          text-sm
                          font-semibold
                          text-white
                          transition
                          hover:opacity-90
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                        "
                      >
                        {startingWorkoutId === workout.id
                          ? "Starting..."
                          : "▶ Start Workout"}
                      </button>
                    )}

                    {/* Started */}
                    {workout.started_at && (
                      <div className="mt-6 space-y-3">
                        <div
                          className="
                            rounded-2xl
                            border
                            border-purple-500/20
                            bg-purple-500/5
                            px-5
                            py-4
                            text-center
                          "
                        >
                          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Workout Timer
                          </p>

                          <p
                            className="
                              mt-2
                              text-4xl
                              font-bold
                              tabular-nums
                              text-purple-400
                            "
                          >
                            {getRemainingSeconds(workout) > 0
                              ? formatRemainingTime(
                                  getRemainingSeconds(workout)
                                )
                              : "00:00"}
                          </p>

                          {getRemainingSeconds(workout) > 0 ? (
                            <p className="mt-2 text-xs text-gray-500">
                              Keep going — complete when the timer reaches zero.
                            </p>
                          ) : (
                            <p className="mt-2 text-xs font-medium text-green-400">
                              ✓ Workout duration completed
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleCompleted(workout)}
                          disabled={getRemainingSeconds(workout) > 0}
                          className={`
                            w-full
                            rounded-xl
                            px-4
                            py-3
                            text-sm
                            font-semibold
                            transition
                            ${
                              getRemainingSeconds(workout) > 0
                                ? "cursor-not-allowed bg-white/5 text-gray-600"
                                : "bg-green-600 text-white hover:bg-green-500"
                            }
                          `}
                        >
                          {getRemainingSeconds(workout) > 0
                            ? `Complete in ${formatRemainingTime(
                                getRemainingSeconds(workout)
                              )}`
                            : "✓ Complete Workout"}
                        </button>
                      </div>
                    )}
                  </>
                )}

                {/* Completed */}
                {workout.completed && (
                  <button
                    type="button"
                    onClick={() => toggleCompleted(workout)}
                    className="
                      mt-6
                      w-full
                      rounded-xl
                      bg-green-500/10
                      px-4
                      py-3
                      text-sm
                      font-semibold
                      text-green-400
                      transition
                      hover:bg-green-500/20
                    "
                  >
                    ✓ Workout Completed
                  </button>
                )}

              </motion.div>
            ))}

          </div>
        )}

      </section>

      {/* ================================================== */}
      {/* CREATE WORKOUT MODAL */}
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
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="
              w-full
              max-w-lg
              rounded-3xl
              border border-purple-500/20
              bg-[#110b18]
              p-8
              shadow-[0_0_60px_rgba(168,85,247,.2)]
            "
          >

            <div className="flex items-center justify-between">

              <h2 className="text-2xl font-bold">
                Add Workout
              </h2>

              <button
                onClick={() => setShowCreate(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={handleCreateWorkout}
              className="mt-6 space-y-5"
            >

              {/* Name */}
              <div>
                <label className="text-sm text-gray-300">
                  Workout Name
                </label>

                <input
                  type="text"
                  placeholder="e.g. Push Day"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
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
                  placeholder="Chest, shoulders and triceps..."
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

              {/* Date */}
              <div>
                <label className="text-sm text-gray-300">
                  Workout Date
                </label>

                <input
                  type="date"
                  value={workoutDate}
                  onChange={(e) =>
                    setWorkoutDate(e.target.value)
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
                  Duration (minutes)
                </label>

                <input
                  type="number"
                  min="1"
                  placeholder="60"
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
                    border border-purple-500/20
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
                    : "Create Workout"}
                </button>

              </div>

            </form>

          </motion.div>

        </div>
      )}

      {/* ================================================== */}
      {/* EDIT WORKOUT MODAL */}
      {/* ================================================== */}

      {showEdit && editingWorkout && (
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
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="
              w-full
              max-w-lg
              rounded-3xl
              border border-purple-500/20
              bg-[#110b18]
              p-8
              shadow-[0_0_60px_rgba(168,85,247,.2)]
            "
          >

            <div className="flex items-center justify-between">

              <h2 className="text-2xl font-bold">
                Edit Workout ✏️
              </h2>

              <button
                onClick={() => {
                  setShowEdit(false);
                  setEditingWorkout(null);
                }}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={handleUpdateWorkout}
              className="mt-6 space-y-5"
            >

              {/* Name */}
              <div>
                <label className="text-sm text-gray-300">
                  Workout Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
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

              {/* Description */}
              <div>
                <label className="text-sm text-gray-300">
                  Description
                </label>

                <textarea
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
                    focus:border-purple-500
                  "
                />
              </div>

              {/* Date */}
              <div>
                <label className="text-sm text-gray-300">
                  Workout Date
                </label>

                <input
                  type="date"
                  value={workoutDate}
                  onChange={(e) =>
                    setWorkoutDate(e.target.value)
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
                  Duration (minutes)
                </label>

                <input
                  type="number"
                  min="1"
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
                    focus:border-purple-500
                  "
                />
              </div>

              {/* Completed */}
              <label
                className="
                  flex
                  cursor-pointer
                  items-center
                  gap-3
                  rounded-xl
                  border
                  border-purple-500/10
                  bg-white/5
                  p-4
                "
              >

                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(e) =>
                    setCompleted(e.target.checked)
                  }
                  className="h-4 w-4 accent-purple-600"
                />

                <span className="text-sm text-gray-300">
                  Workout completed
                </span>

              </label>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => {
                    setShowEdit(false);
                    setEditingWorkout(null);
                  }}
                  className="
                    flex-1
                    rounded-xl
                    border border-purple-500/20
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
                  disabled={updating}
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
                  {updating
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </motion.div>

        </div>
      )}

    </main>
  );
}