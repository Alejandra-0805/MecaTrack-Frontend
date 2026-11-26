import type { RiskLevel } from "@/interfaces/student.interface";

const STYLES: Record<RiskLevel, { label: string; badge: string; dot: string }> = {
  bajo: { label: "Bajo", badge: "bg-emerald-50 text-emerald-700", dot: "bg-ok" },
  medio: { label: "Medio", badge: "bg-amber-50 text-amber-700", dot: "bg-warn" },
  alto: { label: "Alto", badge: "bg-red-50 text-red-700", dot: "bg-bad" },
};

export default function RiskBadge({ level }: { level: RiskLevel }) {
  const s = STYLES[level];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden />
      {s.label}
    </span>
  );
}
