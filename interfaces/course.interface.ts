import type { Student } from "./student.interface";
import type { DashboardSummary, RiskSummary } from "./analytics.interface";

export interface AlertWeek {
  semana: string;
  alto: number;
  medio: number;
}

/** Un grupo de una materia en un periodo: es la unidad con la que trabaja todo el panel. */
export interface Course {
  id: string;
  /** Id del grupo en el backend (MateriasGrupos.IdMateriaGrupo). */
  idMateriaGrupo?: number;
  programa: string;
  materia: string;
  grupo: string;
  periodo: string;
  tipoExamen?: string;
  generacion?: string;
  /** Nombres de las unidades. Si faltan se muestran como "Unidad N". */
  unitNames: string[];
  students: Student[];
  origen: "demo" | "importado" | "api";
  /** Resumen ya agregado (lo que devolvería el backend). Se descarta al modificar alumnos. */
  resumenPrecalculado?: DashboardSummary;
  /** Indicadores de riesgo ya calculados por el backend. */
  riesgoPrecalculado?: RiskSummary;
  historialAlertas?: AlertWeek[];
}
