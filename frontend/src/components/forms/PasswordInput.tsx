import { useState } from "react";
import type { InputHTMLAttributes } from "react";

type PasswordInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export default function PasswordInput({
  label,
  className = "",
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium text-gray-300">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          {...props}
          type={showPassword ? "text" : "password"}
          className={`
            w-full
            rounded-2xl
            border
            border-purple-500/20
            bg-white/5
            px-5
            py-4
            pr-20
            text-white
            outline-none
            backdrop-blur-xl
            transition-all
            duration-300
            placeholder:text-gray-500
            focus:border-purple-500
            focus:ring-2
            focus:ring-purple-500/30
            ${className}
          `}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-5 top-1/2 -translate-y-1/2 text-sm text-purple-300 hover:text-white"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}