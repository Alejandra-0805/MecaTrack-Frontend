"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { AXIS_TICK, CHART, niceMax, quarterTicks, wrapLabel } from "./colors";

interface Row {
  etiqueta: string;
  valor: number;
}

interface HorizontalBarChartProps {
  data: Row[];
  /** "%" para porcentajes, "" para conteos. */
  suffix?: string;
  /** Alto por fila (px). */
  rowHeight?: number;
  /** Máximo mínimo del eje (4 para conteos pequeños). */
  minMax?: number;
  ariaLabel: string;
}

function CategoryTick({ x = 0, y = 0, payload }: { x?: number; y?: number; payload?: { value: string } }) {
  const lines = wrapLabel(payload?.value ?? "", 16);
  const offset = ((lines.length - 1) * 12) / 2;
  return (
    <text x={x - 8} y={y - offset} textAnchor="end" fill="#334155" fontSize={11}>
      {lines.map((line, i) => (
        <tspan key={i} x={x - 8} dy={i === 0 ? 4 : 12}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

export default function HorizontalBarChart({ data, suffix = "", rowHeight = 62, minMax = 4, ariaLabel }: HorizontalBarChartProps) {
  const max = niceMax(Math.max(0, ...data.map((d) => d.valor)), minMax);
  const summary = data.map((d) => `${d.etiqueta}: ${d.valor}${suffix}`).join(". ");
  const height = Math.max(180, data.length * rowHeight + 44);

  return (
    <div role="img" aria-label={`${ariaLabel}. ${summary}`} style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 0 }} barCategoryGap="38%">
          <CartesianGrid stroke={CHART.grid} strokeDasharray="4 4" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, max]}
            ticks={quarterTicks(max)}
            tickFormatter={(v: number) => `${Math.round(v * 10) / 10}${suffix}`}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
          />
          <YAxis type="category" dataKey="etiqueta" width={118} tick={<CategoryTick />} axisLine={{ stroke: CHART.grid }} tickLine={false} />
          <Bar dataKey="valor" fill={CHART.bad} radius={[0, 8, 8, 0]} barSize={16} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
