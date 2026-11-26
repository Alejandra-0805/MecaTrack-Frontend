import type { Student } from "./student.interface";
import type { DashboardSummary } from "./analytics.interface";

export interface AlertWeek {
  semana: string;
  alto: number;
  medio: number;
}


export interface Course {
  id: string;
  programa: string;
  materia: string;
  grupo: string;
  periodo: string;
  tipoExamen?: string;
  generacion?: string;
  
  unitNames: string[];
  students: Student[];
  origen: "demo" | "importado";
  
  resumenPrecalculado?: DashboardSummary;
  historialAlertas?: AlertWeek[];
}
