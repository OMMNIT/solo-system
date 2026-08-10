import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Input from "@/components/forms/Input";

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

      const response = await fetch(
        "http://127.0.0.1:8000/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Invalid email or password.");
        return;
      }

      // Save JWT token
      localStorage.setItem("access_token", data.access_token);

      // Save logged-in user
      localStorage.setItem("user", JSON.stringify(data.user));

      // Go to dashboard
      navigate("/dashboard");
    } catch (err) {
      setError(
        "Unable to connect to the server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="w-full max-w-md rounded-3xl border border-purple-500/20 bg-white/5 p-8 backdrop-blur-2xl shadow-[0_0_60px_rgba(168,85,247,0.15)]"
    >
      <div className="text-center">
        <h1 className="text-4xl font-bold text-purple-400">
          Welcome Back
        </h1>

        <p className="mt-3 text-gray-400">
          Continue your Solo journey.
        </p>
      </div>

      <form
        className="mt-8 space-y-6"
        onSubmit={handleLogin}
      >
        <Input
          label="Email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">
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
                bg-white/5
                px-5
                py-4
                pr-16
                text-white
                outline-none
                backdrop-blur-xl
                transition-all
                duration-300
                placeholder:text-gray-500
                focus:border-purple-500
                focus:ring-2
                focus:ring-purple-500/30
              "
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-purple-300 hover:text-white"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              className="accent-purple-600"
            />

            Remember me
          </label>

          <button
            type="button"
            className="text-sm text-purple-400 hover:text-purple-300"
          >
            Forgot Password?
          </button>
        </div>

        {error && (
          <div className="rounded-lg bg-red-500/10 p-3 text-center text-sm text-red-400">
            {error}
          </div>
        )}

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.03 }}
          whileTap={{ scale: loading ? 1 : 0.97 }}
          className="
            w-full
            rounded-2xl
            bg-gradient-to-r
            from-purple-600
            to-fuchsia-600
            py-4
            text-lg
            font-bold
            text-white
            shadow-[0_0_35px_rgba(168,85,247,.45)]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >
          {loading ? "Logging in..." : "Login"}
        </motion.button>

        <div className="text-center text-sm text-gray-400">
          Don't have an account?

          <button
            type="button"
            onClick={() => navigate("/register")}
            className="ml-2 font-semibold text-purple-400 hover:text-purple-300"
          >
            Register
          </button>
        </div>
      </form>
    </motion.div>
  );
}