"use client";
import { InputHTMLAttributes, ReactNode, useId, useState } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: ReactNode;
  error?: string;
  hint?: string;
}

export default function Input({ label, icon, error, hint, type, className = "", id, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>
        )}
        <input
          id={inputId}
          type={isPassword && visible ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${inputId}-msg` : undefined}
          className={`h-[46px] w-full rounded-xl border bg-white text-sm text-ink placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 ${
            error ? "border-bad focus:ring-bad/25" : "border-line focus:border-brand focus:ring-brand/20"
          } ${icon ? "pl-11" : "pl-4"} ${isPassword ? "pr-20" : "pr-4"} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-brand hover:text-brand-dark"
          >
            {visible ? "Ocultar" : "Mostrar"}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={`${inputId}-msg`} className={`text-xs ${error ? "text-bad" : "text-slate-500"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
