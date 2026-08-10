import { motion } from "framer-motion";
import type { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  className?: string;
  disabled?: boolean;
};

export default function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
}: ButtonProps) {
  const primary =
    "bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-[0_0_30px_rgba(139,92,246,.35)]";

  const secondary =
    "border border-purple-500/30 bg-white/5 text-white backdrop-blur-xl";

  return (
    <motion.button
      type="button"
      whileHover={!disabled ? { scale: 1.05, y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      transition={{
        type: "spring",
        stiffness: 350,
        damping: 20,
      }}
      onClick={onClick}
      disabled={disabled}
      className={`
        group
        relative
        w-full
        overflow-hidden
        rounded-2xl
        px-8
        py-4
        text-lg
        font-semibold
        transition-all
        duration-300
        disabled:cursor-not-allowed
        disabled:opacity-60
        ${
          variant === "primary"
            ? primary
            : secondary
        }
        ${className}
      `}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}