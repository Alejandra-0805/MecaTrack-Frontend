"use client";
import { ButtonHTMLAttributes, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "soft" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
}

const VARIANTS = {
  primary: "bg-brand text-white shadow-brand hover:bg-brand-dark disabled:shadow-none",
  secondary: "bg-white text-slate-800 border border-line shadow-sm hover:bg-slate-50",
  soft: "bg-brand-tint text-brand hover:bg-brand-soft",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
};

const SIZES = {
  sm: "h-9 px-3.5 text-xs rounded-lg",
  md: "h-11 px-5 text-[13px] rounded-xl",
  lg: "h-12 px-6 text-sm rounded-xl",
};

export default function Button({
  variant = "primary",
  size = "md",
  children,
  fullWidth = false,
  loading = false,
  className = "",
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {loading && <LoaderCircle size={16} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
