import { motion } from "framer-motion";
import StatCard from "@/components/ui/StatCard";

export default function Stats() {
  return (
    <section className="relative z-10 mx-auto max-w-7xl px-6 pb-32">

      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mb-16 text-center"
      >
        <h2 className="text-4xl font-bold">
          Your Progress
        </h2>

        <p className="mt-4 text-lg text-gray-400">
          Everything you do earns experience and makes you stronger.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="grid gap-8 md:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          icon="⚡"
          title="Current Level"
          value="27"
        />

        <StatCard
          icon="🏆"
          title="Total XP"
          value="14,820"
        />

        <StatCard
          icon="🔥"
          title="Current Streak"
          value="21 Days"
        />

        <StatCard
          icon="📈"
          title="Today's Progress"
          value="92%"
        />
      </motion.div>

    </section>
  );
}