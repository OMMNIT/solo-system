import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  const handleBeginJourney = () => {
    navigate("/login");
  };

  const handleRegister = () => {
    navigate("/register");
  };

  return (
    <main className="min-h-screen bg-[#05020b] text-white overflow-x-hidden">
      {/* ============================================================
          BACKGROUND
      ============================================================ */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Purple glow */}
        <div
          className="
            absolute
            left-1/2
            top-[-300px]
            h-[700px]
            w-[700px]
            -translate-x-1/2
            rounded-full
            bg-purple-700/20
            blur-[220px]
          "
        />

        {/* Pink glow */}
        <div
          className="
            absolute
            right-[-250px]
            top-[300px]
            h-[500px]
            w-[500px]
            rounded-full
            bg-fuchsia-600/10
            blur-[200px]
          "
        />

        {/* Violet glow */}
        <div
          className="
            absolute
            bottom-[-250px]
            left-[-200px]
            h-[500px]
            w-[500px]
            rounded-full
            bg-violet-600/10
            blur-[200px]
          "
        />

        {/* Grid */}
        <div
          className="
            absolute
            inset-0
            opacity-[0.08]
            [background-image:linear-gradient(rgba(168,85,247,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.35)_1px,transparent_1px)]
            [background-size:64px_64px]
          "
        />
      </div>

      {/* ============================================================
          NAVBAR
      ============================================================ */}

      <nav className="relative z-20 border-b border-purple-500/10 bg-black/20 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-8">
          {/* Logo */}

          <button
            type="button"
            onClick={() => navigate("/")}
            className="
              text-xl
              font-bold
              text-purple-400
              transition
              hover:text-purple-300
            "
          >
            Solo System 🚀
          </button>

          {/* Navigation */}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="
                rounded-xl
                px-4
                py-2
                text-sm
                font-medium
                text-gray-300
                transition
                hover:bg-white/5
                hover:text-white
              "
            >
              Login
            </button>

            <button
              type="button"
              onClick={handleRegister}
              className="
                rounded-xl
                border
                border-purple-500/30
                bg-purple-600/10
                px-4
                py-2
                text-sm
                font-semibold
                text-purple-300
                transition
                hover:bg-purple-600/20
                hover:text-white
              "
            >
              Sign Up
            </button>
          </div>
        </div>
      </nav>

      {/* ============================================================
          HERO
      ============================================================ */}

      <section
        className="
          relative
          z-10
          flex
          min-h-[calc(100vh-81px)]
          items-center
          justify-center
          px-6
          py-20
        "
      >
        <div className="mx-auto w-full max-w-6xl text-center">
          {/* Streak badge */}

          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-10 flex justify-center"
          >
            <div
              className="
                rounded-full
                border
                border-purple-500/20
                bg-white/[0.03]
                px-5
                py-2
                text-sm
                text-gray-300
                backdrop-blur-xl
                shadow-[0_0_30px_rgba(168,85,247,0.08)]
              "
            >
              🔥 21 Day Streak
            </div>
          </motion.div>

          {/* Main heading */}

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="
              text-7xl
              font-black
              tracking-tight
              md:text-8xl
              lg:text-[9rem]
            "
          >
            <span
              className="
                bg-gradient-to-r
                from-purple-300
                via-fuchsia-400
                to-purple-500
                bg-clip-text
                text-transparent
              "
            >
              Solo System
            </span>
          </motion.h1>

          {/* Description */}

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mx-auto mt-8 max-w-3xl"
          >
            <p className="text-xl text-gray-200 md:text-2xl">
              Become the strongest version of yourself.
            </p>

            <p className="mt-4 text-base leading-8 text-gray-400 md:text-lg">
              Track habits, workouts, XP, levels and dominate every single
              day.
            </p>
          </motion.div>

          {/* ========================================================
              BEGIN JOURNEY BUTTON
          ======================================================== */}

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.7,
              delay: 0.3,
              type: "spring",
            }}
            className="mt-14 flex justify-center"
          >
            <button
              type="button"
              onClick={handleBeginJourney}
              className="
                group
                relative
                rounded-2xl
                border
                border-purple-300
                bg-gradient-to-r
                from-purple-600
                via-fuchsia-600
                to-purple-600
                px-10
                py-5
                text-lg
                font-bold
                text-white
                shadow-[0_0_35px_rgba(168,85,247,0.45)]
                transition-all
                duration-300
                hover:scale-105
                hover:shadow-[0_0_55px_rgba(168,85,247,0.65)]
                active:scale-95
              "
            >
              <span className="relative z-10">
                🚀 Begin Your Journey
              </span>

              <div
                className="
                  absolute
                  inset-0
                  rounded-2xl
                  bg-white/10
                  opacity-0
                  transition
                  group-hover:opacity-100
                "
              />
            </button>
          </motion.div>

          {/* Small text */}

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-5 text-sm text-gray-500"
          >
            Start building your system today.
          </motion.p>
        </div>
      </section>

      {/* ============================================================
          PROGRESS SECTION
      ============================================================ */}

      <section
        className="
          relative
          z-10
          border-t
          border-purple-500/10
          bg-black/30
          px-6
          py-20
          md:px-8
        "
      >
        <div className="mx-auto max-w-7xl">
          {/* Heading */}

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-4xl font-bold md:text-5xl">
              Your Progress
            </h2>

            <p className="mt-4 text-lg text-gray-400">
              Everything you do earns experience and makes you stronger.
            </p>
          </motion.div>

          {/* ========================================================
              STAT CARDS
          ======================================================== */}

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* XP */}

            <ProgressCard
              icon="⚡"
              title="Experience"
              description="Earn XP by completing your goals."
            />

            {/* Level */}

            <ProgressCard
              icon="🏆"
              title="Levels"
              description="Level up as you build discipline."
            />

            {/* Streak */}

            <ProgressCard
              icon="🔥"
              title="Streaks"
              description="Stay consistent and protect your streak."
            />

            {/* Progress */}

            <ProgressCard
              icon="📈"
              title="Progress"
              description="See how far you've come."
            />
          </div>
        </div>
      </section>

      {/* ============================================================
          HOW IT WORKS
      ============================================================ */}

      <section
        className="
          relative
          z-10
          border-t
          border-purple-500/10
          px-6
          py-24
          md:px-8
        "
      >
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <p className="text-sm font-semibold tracking-[0.3em] text-purple-400">
              THE SYSTEM
            </p>

            <h2 className="mt-3 text-4xl font-bold md:text-5xl">
              Build yourself every day.
            </h2>
          </motion.div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            <SystemCard
              number="01"
              title="Set Your Goals"
              description="Create workouts, habits and quests that move you toward becoming better."
            />

            <SystemCard
              number="02"
              title="Take Action"
              description="Complete your daily challenges and turn consistency into experience."
            />

            <SystemCard
              number="03"
              title="Level Up"
              description="Earn XP, build streaks and watch your character progress."
            />
          </div>
        </div>
      </section>

      {/* ============================================================
          FINAL CTA
      ============================================================ */}

      <section
        className="
          relative
          z-10
          border-t
          border-purple-500/10
          px-6
          py-24
          md:px-8
        "
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="
            mx-auto
            max-w-5xl
            rounded-3xl
            border
            border-purple-500/20
            bg-white/[0.03]
            p-10
            text-center
            backdrop-blur-xl
            shadow-[0_0_80px_rgba(168,85,247,0.08)]
            md:p-16
          "
        >
          <div className="text-5xl">⚔️</div>

          <h2 className="mt-6 text-4xl font-bold md:text-5xl">
            Your journey starts now.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-gray-400">
            Stop waiting for motivation. Build discipline, track your
            progress and become the person you want to be.
          </p>

          <button
            type="button"
            onClick={handleBeginJourney}
            className="
              mt-9
              rounded-2xl
              border
              border-purple-300
              bg-gradient-to-r
              from-purple-600
              to-fuchsia-600
              px-8
              py-4
              font-bold
              text-white
              shadow-[0_0_30px_rgba(168,85,247,0.35)]
              transition-all
              hover:scale-105
              hover:shadow-[0_0_45px_rgba(168,85,247,0.55)]
              active:scale-95
            "
          >
            🚀 Start Solo System
          </button>
        </motion.div>
      </section>

      {/* ============================================================
          FOOTER
      ============================================================ */}

      <footer className="relative z-10 border-t border-purple-500/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-gray-500 md:flex-row">
          <p>© {new Date().getFullYear()} Solo System</p>

          <div className="flex gap-5">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="transition hover:text-purple-400"
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => navigate("/register")}
              className="transition hover:text-purple-400"
            >
              Register
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}

/* ================================================================
   PROGRESS CARD
================================================================ */

interface ProgressCardProps {
  icon: string;
  title: string;
  description: string;
}

function ProgressCard({
  icon,
  title,
  description,
}: ProgressCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -5 }}
      className="
        rounded-3xl
        border
        border-purple-500/10
        bg-white/[0.03]
        p-7
        backdrop-blur-xl
        transition
        hover:border-purple-500/30
        hover:bg-purple-500/[0.05]
      "
    >
      <div className="text-4xl">{icon}</div>

      <h3 className="mt-6 text-xl font-bold">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-6 text-gray-400">
        {description}
      </p>
    </motion.div>
  );
}

/* ================================================================
   SYSTEM CARD
================================================================ */

interface SystemCardProps {
  number: string;
  title: string;
  description: string;
}

function SystemCard({
  number,
  title,
  description,
}: SystemCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      whileHover={{ y: -5 }}
      className="
        rounded-3xl
        border
        border-purple-500/10
        bg-white/[0.03]
        p-8
        backdrop-blur-xl
        transition
        hover:border-purple-500/30
      "
    >
      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-xl
          bg-purple-600/10
          font-bold
          text-purple-400
        "
      >
        {number}
      </div>

      <h3 className="mt-6 text-2xl font-bold">
        {title}
      </h3>

      <p className="mt-4 leading-7 text-gray-400">
        {description}
      </p>
    </motion.div>
  );
}