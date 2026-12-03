import type { Student } from "./student.interface";
import type { DashboardSummary, RiskSummary } from "./analytics.interface";

export interface AlertWeek {
  semana: string;
  alto: number;
  medio: number;
}

export interface Course {
  id: string;
  idMateriaGrupo?: number;
  programa: string;
  materia: string;
  grupo: string;
  periodo: string;
  tipoExamen?: string;
  generacion?: string;
  unitNames: string[];
  students: Student[];
  origen: "demo" | "importado" | "api";
  resumenPrecalculado?: DashboardSummary;
  riesgoPrecalculado?: RiskSummary;
  historialAlertas?: AlertWeek[];
}
