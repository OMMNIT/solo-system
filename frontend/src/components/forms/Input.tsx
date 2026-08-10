import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export default function Input({
  label,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium text-gray-300">
          {label}
        </label>
      )}

      <input
        {...props}
        className={`
          w-full
          rounded-2xl
          border
          border-purple-500/20
          bg-white/5
          px-5
          py-4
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
    </div>
  );
}