import { ReactNode } from "react";

type Tone = "ink" | "ok" | "bad" | "warn" | "muted";

const TONE_TEXT: Record<Tone, string> = {
  ink: "text-slate-500",
  ok: "text-ok",
  bad: "text-bad",
  warn: "text-amber-600",
  muted: "text-slate-500",
};

interface StatCardProps {
  icon: ReactNode;
  /** Clases de fondo y color del icono, p. ej. "bg-emerald-50 text-ok". */
  iconClassName: string;
  label: string;
  value: ReactNode;
  caption?: string;
  captionTone?: Tone;
}

export default function StatCard({ icon, iconClassName, label, value, caption, captionTone = "muted" }: StatCardProps) {
  return (
    <div className="relative rounded-2xl border border-line/70 bg-white p-5 shadow-card">
      <span className="absolute right-5 top-5 h-2 w-2 rounded-full bg-brand" aria-hidden />
      <div className={`mb-5 flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}>{icon}</div>
      <p className="text-[10px] font-bold uppercase tracking-label text-slate-500">{label}</p>
      <p className="mt-1 text-[34px] font-extrabold leading-none tracking-tight text-ink">{value}</p>
      {caption && <p className={`mt-3 text-xs font-semibold ${TONE_TEXT[captionTone]}`}>{caption}</p>}
    </div>
  );
}
