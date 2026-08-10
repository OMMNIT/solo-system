import { motion } from "framer-motion";

export default function HeroBackground() {
  return (
    <>
      {/* Purple Glow */}
      <div className="absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-purple-700/20 blur-[160px]" />

      {/* Left Orb */}
      <motion.div
        animate={{
          y: [0, -40, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
        }}
        className="absolute left-24 top-48 h-48 w-48 rounded-full bg-fuchsia-500/10 blur-[100px]"
      />

      {/* Right Orb */}
      <motion.div
        animate={{
          y: [0, 35, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
        }}
        className="absolute right-24 top-64 h-56 w-56 rounded-full bg-purple-500/10 blur-[120px]"
      />

      {/* Grid */}
      <div
        className="
        absolute inset-0
        bg-[linear-gradient(rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.04)_1px,transparent_1px)]
        bg-[size:60px_60px]
        opacity-30
        "
      />
    </>
  );
}