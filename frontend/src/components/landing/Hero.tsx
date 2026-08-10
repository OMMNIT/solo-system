import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import FloatingOrbs from "@/components/ui/FloatingOrbs";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">

      <FloatingOrbs />

      {/* Background Grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Center Glow */}
      <div className="absolute left-1/2 top-0 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-purple-700/20 blur-[220px]" />

      {/* Left Glow */}
      <div className="absolute left-[-120px] top-[300px] h-[350px] w-[350px] rounded-full bg-fuchsia-500/10 blur-[180px]" />

      {/* Right Glow */}
      <div className="absolute right-[-120px] top-[500px] h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[180px]" />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pt-36 pb-20 text-center">

        {/* Badge */}

        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-8 rounded-full border border-purple-500/30 bg-purple-500/10 px-5 py-2 backdrop-blur-xl"
        >
          ⚔️ Become Your Strongest Version
        </motion.div>

        {/* Title */}

        <motion.h1
          initial={{ opacity: 0, y: 70 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-r from-violet-300 via-fuchsia-400 to-purple-600 bg-clip-text text-7xl font-black leading-[1.15] text-transparent md:text-9xl"
        >
          Solo System
        </motion.h1>

        {/* Subtitle */}

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-10 max-w-3xl text-xl leading-9 text-gray-300"
        >
          Become the strongest version of yourself.
          <br />
          Track habits, workouts, XP, levels and dominate every single day.
        </motion.p>

        {/* CTA */}

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12"
        >
          <Button>
            🚀 Begin Your Journey
          </Button>
        </motion.div>

        {/* Floating XP */}

        <motion.div
          animate={{
            y: [0, -12, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
          }}
          className="absolute left-16 top-52 hidden rounded-full border border-purple-500/20 bg-black/40 px-5 py-3 backdrop-blur-xl lg:block"
        >
          ⚡ +240 XP
        </motion.div>

        {/* Floating Streak */}

        <motion.div
          animate={{
            y: [0, 12, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
          }}
          className="absolute right-20 top-72 hidden rounded-full border border-purple-500/20 bg-black/40 px-5 py-3 backdrop-blur-xl lg:block"
        >
          🔥 21 Day Streak
        </motion.div>

      </div>

    </section>
  );
}