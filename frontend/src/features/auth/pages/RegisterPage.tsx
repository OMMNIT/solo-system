import { motion } from "framer-motion";
import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05020b] text-white">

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

      {/* Top Glow */}
      <div className="absolute left-1/2 top-0 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-purple-700/20 blur-[220px]" />

      {/* Left Glow */}
      <div className="absolute left-[-150px] top-[250px] h-[350px] w-[350px] rounded-full bg-fuchsia-500/10 blur-[180px]" />

      {/* Right Glow */}
      <div className="absolute right-[-150px] bottom-0 h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[180px]" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <RegisterForm />
        </motion.div>

      </div>

    </main>
  );
}