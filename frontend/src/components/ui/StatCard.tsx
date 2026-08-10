import { motion } from "framer-motion";

type StatCardProps = {
  icon: string;
  title: string;
  value: string;
};

export default function StatCard({
  icon,
  title,
  value,
}: StatCardProps) {
  return (
    <motion.div
      whileHover={{
        y: -8,
        scale: 1.03,
      }}
      transition={{
        duration: 0.25,
      }}
      className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_0_40px_rgba(139,92,246,.15)]"
    >
      <div className="text-4xl">{icon}</div>

      <h3 className="mt-4 text-gray-400">
        {title}
      </h3>

      <p className="mt-2 text-3xl font-bold text-white">
        {value}
      </p>
    </motion.div>
  );
}