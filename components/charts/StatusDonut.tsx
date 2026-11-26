"use client";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { percent } from "@/utils/formatters";
import { CHART } from "./colors";

interface StatusDonutProps {
  total: number;
  enRegla: number;
  enRiesgo: number;
  reprobados: number;
}

export default function StatusDonut({ total, enRegla, enRiesgo, reprobados }: StatusDonutProps) {
  const rows = [
    { name: "En regla", value: enRegla, color: CHART.ok },
    { name: "En riesgo", value: enRiesgo, color: CHART.warn },
    { name: "Reprobados", value: reprobados, color: CHART.bad },
  ];
  const summary = rows.map((r) => `${r.name}: ${percent(r.value, total)}%`).join(", ");

  return (
    <div
      role="img"
      aria-label={`Proporción del estatus del grupo. ${summary}`}
      className="flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10"
    >
      <div className="relative h-[170px] w-[170px] flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total === 0 ? [{ name: "Sin datos", value: 1, color: "#E5E7EB" }] : rows}
              dataKey="value"
              innerRadius={62}
              outerRadius={84}
              paddingAngle={total === 0 ? 0 : 2}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={false}
            >
              {(total === 0 ? [{ color: "#E5E7EB" }] : rows).map((r, i) => (
                <Cell key={i} fill={r.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[32px] font-extrabold leading-none text-ink">{total}</span>
          <span className="mt-1 text-[11px] text-slate-500">alumnos</span>
        </div>
      </div>

      <ul className="w-full max-w-[210px] space-y-3 text-[13px]">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-2.5">
            <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: r.color }} aria-hidden />
            <span className="flex-1 text-slate-600">{r.name}</span>
            <span className="font-extrabold text-ink">{percent(r.value, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
