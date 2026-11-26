export type RiskLevel = "bajo" | "medio" | "alto";
export type StudentStatus = "enRegla" | "enRiesgo" | "reprobado";
export type Grade = number | null;


export type UnitGrades = [Grade, Grade, Grade];

export interface Student {
  matricula: string;
  nombre: string;
  
  asistencia: number | null;
  unidades: UnitGrades;
  
  recuperaciones?: UnitGrades;
  calificacionFinal?: Grade;
  extra?: Grade;
  
  historialSemestres?: number[];
  asistenciaDetalle?: { presentes: number; ausencias: number };
}

export type StudentFormValues = {
  matricula: string;
  nombre: string;
  unidades: [string, string, string];
  asistencia: string;
};
