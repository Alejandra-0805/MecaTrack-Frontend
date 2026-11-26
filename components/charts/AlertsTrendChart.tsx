"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AlertWeek } from "@/interfaces/course.interface";
import { AXIS_TICK, CHART, niceMax, quarterTicks } from "./colors";

export default function AlertsTrendChart({ data }: { data: AlertWeek[] }) {
  const max = niceMax(Math.max(0, ...data.flatMap((d) => [d.alto, d.medio])));
  const summary = data.map((d) => `${d.semana}: ${d.alto} alto, ${d.medio} medio`).join(". ");

  return (
    <div role="img" aria-label={`Evolución de alertas en las últimas cuatro semanas. ${summary}`}>
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 14, left: -18, bottom: 0 }}>
            <CartesianGrid stroke={CHART.grid} strokeDasharray="4 4" />
            <XAxis dataKey="semana" tick={AXIS_TICK} axisLine={{ stroke: CHART.grid }} tickLine={false} />
            <YAxis domain={[0, max]} ticks={quarterTicks(max)} tick={AXIS_TICK} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E5E7EB", fontSize: 12 }} />
            <Line type="linear" dataKey="alto" name="Riesgo alto" stroke={CHART.bad} strokeWidth={2.5} dot={{ r: 3.5, fill: "#fff", strokeWidth: 2 }} isAnimationActive={false} />
            <Line type="linear" dataKey="medio" name="Riesgo medio" stroke={CHART.warn} strokeWidth={2.5} dot={{ r: 3.5, fill: "#fff", strokeWidth: 2 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 flex items-center justify-center gap-5 text-[11px] font-semibold">
        <li className="flex items-center gap-1.5" style={{ color: CHART.bad }}>
          <span className="h-2 w-2 rounded-full" style={{ background: CHART.bad }} aria-hidden /> Riesgo alto
        </li>
        <li className="flex items-center gap-1.5" style={{ color: CHART.warn }}>
          <span className="h-2 w-2 rounded-full" style={{ background: CHART.warn }} aria-hidden /> Riesgo medio
        </li>
      </ul>
    </div>
  );
}
