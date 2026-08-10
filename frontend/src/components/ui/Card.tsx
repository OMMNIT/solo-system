import { motion } from "framer-motion";
import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export default function Card({
  children,
  className = "",
}: CardProps) {
  return (
    <motion.div
      whileHover={{
        y: -8,
        scale: 1.02,
      }}
      transition={{
        duration: 0.25,
      }}
      className={`
        relative
        overflow-hidden
        rounded-3xl
        border
        border-purple-500/20
        bg-white/[0.03]
        backdrop-blur-2xl
        p-7
        shadow-[0_0_40px_rgba(168,85,247,.08)]
        transition-all
        duration-300
        hover:border-purple-500/40
        hover:shadow-[0_0_60px_rgba(168,85,247,.2)]
        ${className}
      `}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent" />

      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}