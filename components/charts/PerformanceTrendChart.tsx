"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AXIS_TICK, CHART } from "./colors";

/** Promedio general por semestre. */
export default function PerformanceTrendChart({ points }: { points: { semestre: number; promedio: number }[] }) {
  const data = points.map((p) => ({ semestre: `${p.semestre}°`, promedio: p.promedio }));
  const summary = data.map((d) => `${d.semestre}: ${d.promedio}`).join(", ");

  return (
    <div role="img" aria-label={`Trayectoria de rendimiento académico por semestre. ${summary}`} className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: -14, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="semestre" tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <YAxis domain={[50, 100]} ticks={[50, 65, 80, 95, 100]} tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E5E7EB", fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="promedio"
            name="Promedio"
            stroke={CHART.bad}
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#fff", stroke: CHART.bad, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
