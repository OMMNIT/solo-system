import { motion } from "framer-motion";

export default function FloatingOrbs() {
  return (
    <>
      <motion.div
        animate={{
          x: [0, 60, -40, 0],
          y: [0, -50, 40, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute left-10 top-28 h-56 w-56 rounded-full bg-purple-600/20 blur-[120px]"
      />

      <motion.div
        animate={{
          x: [0, -80, 40, 0],
          y: [0, 60, -30, 0],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-20 top-48 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-[140px]"
      />

      <motion.div
        animate={{
          x: [0, 30, -30, 0],
          y: [0, -40, 50, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-10 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-blue-500/10 blur-[150px]"
      />
    </>
  );
}