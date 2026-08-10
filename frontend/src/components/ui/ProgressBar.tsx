import { motion } from "framer-motion";

type Props = {
  value: number;
};

export default function ProgressBar({
  value,
}: Props) {
  return (
    <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-white/10">
      <motion.div
        initial={{ width: 0 }}
        animate={{
          width: `${value}%`,
        }}
        transition={{
          duration: 1.4,
        }}
        className="
          h-full
          rounded-full
          bg-gradient-to-r
          from-violet-500
          via-fuchsia-500
          to-pink-500
        "
      />
    </div>
  );
}