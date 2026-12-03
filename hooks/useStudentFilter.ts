import { useMemo, useState } from "react";
import type { RiskRow } from "@/interfaces/analytics.interface";
import { normalizeText } from "@/utils/formatters";

export type StudentFilter = "todos" | "riesgo" | "aprobados";

/** Búsqueda por nombre/matrícula + filtro de estatus (En riesgo = riesgo alto, Aprobados = riesgo bajo, como en el PDF). */
export function useStudentFilter(rows: RiskRow[]) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StudentFilter>("todos");

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return rows.filter((r) => {
      if (filter === "riesgo" && r.riesgo !== "alto") return false;
      if (filter === "aprobados" && r.riesgo !== "bajo") return false;
      if (!q) return true;
      return normalizeText(r.student.nombre).includes(q) || r.student.matricula.includes(q.toLowerCase());
    });
  }, [rows, query, filter]);

  return { query, setQuery, filter, setFilter, filtered };
}
