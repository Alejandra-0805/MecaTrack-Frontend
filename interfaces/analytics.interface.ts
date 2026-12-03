import type { RiskLevel, Student } from "./student.interface";

export type ActionSeverity = "bad" | "warn" | "ok";

export interface UnitDistribution {
  unidad: string;
  aprobados: number;
  regulares: number;
  reprobados: number;
}

export interface PriorityAction {
  id: string;
  severity: ActionSeverity;
  title: string;
  detail: string;
}

export interface DashboardSummary {
  total: number;
  promedio: number | null;
  /** Comparación con el periodo anterior. `null` si no hay datos para comparar. */
  tendencia: string | null;
  enRiesgo: number;
  favorables: number;
  /** Porcentajes de la dona «Proporción del estatus del grupo». */
  estatus: { enRegla: number; enRiesgo: number; reprobados: number };
  porUnidad: UnitDistribution[];
  reprobacionPorUnidad: { etiqueta: string; porcentaje: number }[];
  acciones: PriorityAction[];
  pendientes: number;
}

export interface RiskRow {
  student: Student;
  riesgo: RiskLevel;
  promedio: number | null;
  reprobadas: number;
}

export interface RiskSummary {
  alto: number;
  medio: number;
  asistenciaCritica: number;
  unidadesReprobadas: number;
  factores: { etiqueta: string; valor: number }[];
  requierenAtencion: RiskRow[];
}
