"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { UnitDistribution } from "@/interfaces/analytics.interface";
import { AXIS_TICK, CHART, niceMax, quarterTicks } from "./colors";

const SERIES = [
  { key: "aprobados", label: "Aprobados", color: CHART.ok },
  { key: "regulares", label: "Regulares", color: CHART.warn },
  { key: "reprobados", label: "Reprobados", color: CHART.bad },
] as const;

export default function GradesByUnitChart({ data }: { data: UnitDistribution[] }) {
  const max = niceMax(Math.max(0, ...data.flatMap((d) => [d.aprobados, d.regulares, d.reprobados])));
  const summary = data
    .map((d) => `${d.unidad}: ${d.aprobados} aprobados, ${d.regulares} regulares, ${d.reprobados} reprobados`)
    .join(". ");

  return (
    <div role="img" aria-label={`Distribución de calificaciones por unidad. ${summary}`}>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="20%" barGap={4}>
            <CartesianGrid stroke={CHART.grid} strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="unidad" tick={{ ...AXIS_TICK, fill: "#334155" }} axisLine={{ stroke: CHART.grid }} tickLine={false} />
            <YAxis domain={[0, max]} ticks={quarterTicks(max)} tick={AXIS_TICK} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: "rgba(15,23,42,0.04)" }} contentStyle={{ borderRadius: 12, border: "1px solid #E5E7EB", fontSize: 12 }} />
            {SERIES.map((s) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[5, 5, 0, 0]} maxBarSize={42} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 flex items-center justify-center gap-5 text-[11px] font-semibold">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5" style={{ color: s.color }}>
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
