import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/forms/Input";
import PasswordInput from "@/components/forms/PasswordInput";
import { motion } from "framer-motion";

export default function RegisterForm() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const passwordStrength = () => {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
  };

  const strength = passwordStrength();

  const strengthColor = () => {
    switch (strength) {
      case 1:
        return "bg-red-500";
      case 2:
        return "bg-orange-500";
      case 3:
        return "bg-yellow-500";
      case 4:
        return "bg-green-500";
      default:
        return "bg-gray-700";
    }
  };

  const strengthText = () => {
    switch (strength) {
      case 1:
        return "Weak";
      case 2:
        return "Fair";
      case 3:
        return "Good";
      case 4:
        return "Strong";
      default:
        return "";
    }
  };

  const handleRegister = async () => {
    setError("");
    setSuccess("");

    // Frontend validation
    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://127.0.0.1:8000/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: fullName,
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Registration failed.");
        return;
      }

      setSuccess("Account created successfully!");

      // Clear password fields
      setPassword("");
      setConfirmPassword("");

      // Go to login after a short delay
      setTimeout(() => {
        navigate("/login");
      }, 1000);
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
      initial={{ opacity: 0, y: 35 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/5 p-10 shadow-[0_0_70px_rgba(168,85,247,.12)] backdrop-blur-2xl"
    >
      <h1 className="text-center text-3xl font-bold">
        Join Solo System
      </h1>

      <p className="mt-4 text-center text-gray-400">
        Start your leveling journey today.
      </p>

      <div className="mt-10 space-y-6">
        <div>
          <label className="mb-2 block text-sm font-semibold">
            Full Name
          </label>

          <Input
            placeholder="Enter your name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Email
          </label>

          <Input
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Password
          </label>

          <PasswordInput
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-700">
            <div
              className={`h-full transition-all duration-500 ${strengthColor()}`}
              style={{ width: `${strength * 25}%` }}
            />
          </div>

          <p className="mt-2 text-sm text-gray-400">
            {strengthText()}
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Confirm Password
          </label>

          <PasswordInput
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-500/10 p-3 text-center text-sm text-red-400">
            {error}
          </p>
        )}

        {success && (
          <p className="rounded-lg bg-green-500/10 p-3 text-center text-sm text-green-400">
            {success}
          </p>
        )}

        <Button onClick={handleRegister} disabled={loading}>
          {loading ? "Creating Account..." : "🚀 Create Account"}
        </Button>

        <p className="text-center text-gray-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-purple-400 hover:text-purple-300"
          >
            Login
          </Link>
        </p>
      </div>
    </motion.div>
  );
}