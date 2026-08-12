import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import Input from "@/components/forms/Input";
import apiClient from "@/api/axios";

export default function LoginForm() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const response = await apiClient.post("/auth/login", {
        email: email.trim(),
        password: password,
      });

      const data = response.data;

      // Save JWT token
      localStorage.setItem("access_token", data.access_token);

      // Save logged-in user
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      // Go to dashboard
      navigate("/dashboard");
    } catch (err: any) {
      const message =
        err.response?.data?.detail ||
        "Unable to connect to the server. Please make sure the backend is running.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08030f] text-white">
      {/* ====================================================== */}
      {/* BACKGROUND */}
      {/* ====================================================== */}

      <div className="pointer-events-none absolute inset-0">
        {/* Purple glow */}
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-purple-700/20 blur-[140px]" />

        <div className="absolute -left-40 top-20 h-[400px] w-[400px] rounded-full bg-fuchsia-600/10 blur-[120px]" />

        <div className="absolute -right-40 bottom-10 h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[120px]" />

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(168,85,247,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.25) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <header className="relative z-10 flex h-20 items-center justify-between border-b border-white/5 px-6 sm:px-10 lg:px-16">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="text-xl font-bold tracking-tight text-white transition hover:text-purple-300"
        >
          <span className="bg-gradient-to-r from-purple-300 via-fuchsia-400 to-purple-500 bg-clip-text text-transparent">
            Solo System
          </span>{" "}
          🚀
        </button>

        <button
          type="button"
          onClick={() => navigate("/register")}
          className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-2.5 text-sm font-semibold text-purple-200 transition hover:border-purple-400/60 hover:bg-purple-500/20 hover:text-white"
        >
          Sign Up
        </button>
      </header>

      {/* ====================================================== */}
      {/* MAIN */}
      {/* ====================================================== */}

      <main className="relative z-10 flex min-h-[calc(100vh-5rem)] items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          {/* ================================================== */}
          {/* LOGIN CARD */}
          {/* ================================================== */}

          <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-[#11091c]/80 p-7 shadow-[0_0_80px_rgba(168,85,247,0.15)] backdrop-blur-2xl sm:p-9">
            {/* Card top glow */}
            <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-[80px]" />

            <div className="relative">
              {/* Icon */}
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15, duration: 0.4 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-400/20 bg-gradient-to-br from-purple-600/30 to-fuchsia-600/20 text-3xl shadow-[0_0_30px_rgba(168,85,247,0.2)]"
              >
                🚀
              </motion.div>

              {/* Heading */}
              <div className="mt-6 text-center">
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  <span className="bg-gradient-to-r from-purple-300 via-fuchsia-400 to-purple-500 bg-clip-text text-transparent">
                    Welcome Back
                  </span>
                </h1>

                <p className="mt-3 text-sm text-gray-400 sm:text-base">
                  Continue your Solo journey.
                </p>
              </div>

              {/* ================================================== */}
              {/* FORM */}
              {/* ================================================== */}

              <form
                className="mt-8 space-y-5"
                onSubmit={handleLogin}
              >
                {/* Email */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Email
                  </label>

                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="
                        w-full
                        rounded-2xl
                        border
                        border-purple-500/20
                        bg-white/[0.04]
                        px-5
                        py-4
                        pr-16
                        text-white
                        outline-none
                        backdrop-blur-xl
                        transition-all
                        duration-300
                        placeholder:text-gray-600
                        hover:border-purple-500/40
                        focus:border-purple-500
                        focus:bg-white/[0.06]
                        focus:ring-2
                        focus:ring-purple-500/20
                      "
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-purple-300 transition hover:text-white"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Remember / Forgot */}
                <div className="flex items-center justify-between">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-400">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-purple-500/30 bg-white/5 accent-purple-600"
                    />

                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setError("Password recovery is not available yet.");
                    }}
                    className="text-sm text-purple-400 transition hover:text-purple-300"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* Error */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-sm text-red-400"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Login button */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{
                    scale: loading ? 1 : 1.02,
                  }}
                  whileTap={{
                    scale: loading ? 1 : 0.98,
                  }}
                  className="
                    w-full
                    rounded-2xl
                    bg-gradient-to-r
                    from-purple-600
                    via-fuchsia-600
                    to-purple-600
                    bg-[length:200%_100%]
                    py-4
                    text-lg
                    font-bold
                    text-white
                    shadow-[0_0_35px_rgba(168,85,247,0.35)]
                    transition-all
                    duration-500
                    hover:bg-right
                    hover:shadow-[0_0_50px_rgba(168,85,247,0.5)]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  {loading ? "Logging in..." : "Login"}
                </motion.button>

                {/* Register */}
                <div className="pt-2 text-center text-sm text-gray-400">
                  Don't have an account?

                  <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="ml-2 font-semibold text-purple-400 transition hover:text-purple-300"
                  >
                    Register
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Bottom text */}
          <p className="mt-6 text-center text-xs text-gray-600">
            Build yourself. One day at a time.
          </p>
        </motion.div>
      </main>
    </div>
  );
}