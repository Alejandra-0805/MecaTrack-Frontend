export const CHART = {
  ok: "#10B981",
  warn: "#F59E0B",
  bad: "#DC2626",
  brand: "#C20008",
  grid: "#E5E7EB",
  axis: "#64748B",
  ink: "#0B0B1E",
} as const;

export const AXIS_TICK = { fill: CHART.axis, fontSize: 11 } as const;

/** Divide una etiqueta larga en líneas cortas para ejes categóricos. */
export function wrapLabel(label: string, maxChars = 13): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of label.split(" ")) {
    if ((current + " " + word).trim().length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Máximo "redondo" divisible en 4 tramos iguales (p. ej. 25 → 28, 3 → 4). */
export function niceMax(value: number, minimum = 4): number {
  return Math.max(minimum, Math.ceil(value / 4) * 4);
}

export const quarterTicks = (max: number) => [0, max / 4, max / 2, (max * 3) / 4, max];
