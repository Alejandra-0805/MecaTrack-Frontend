"use client";
import { ReactNode, SelectHTMLAttributes, useId } from "react";
import { ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  label?: string;
  options: SelectOption[];
  icon?: ReactNode;
  error?: string;
  /** "filter" = etiqueta pequeña en mayúsculas y fondo gris (barra de filtros del Panel). */
  variant?: "default" | "filter";
}

export default function Select({ label, options, icon, error, variant = "default", className = "", id, ...props }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const filter = variant === "filter";

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className={filter ? "text-[10px] font-bold uppercase tracking-label text-slate-500" : "field-label"}
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>}
        <select
          id={selectId}
          aria-invalid={!!error}
          className={`w-full appearance-none rounded-xl border pr-10 text-sm text-ink transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
            filter ? "h-11 border-line bg-surface font-semibold" : "h-[46px] bg-white"
          } ${error ? "border-bad focus:ring-bad/25" : "border-line focus:border-brand focus:ring-brand/20"} ${
            icon ? "pl-11" : "pl-4"
          } ${className}`}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
      </div>
      {error && <p className="text-xs text-bad">{error}</p>}
    </div>
  );
}
