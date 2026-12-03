export type RiskLevel = "bajo" | "medio" | "alto";
export type StudentStatus = "enRegla" | "enRiesgo" | "reprobado";
export type Grade = number | null;

export type UnitGrades = [Grade, Grade, Grade];

export interface StudentSummary {
  promedio: number;
  reprobadas: number;
  riesgo: RiskLevel;
}

export interface Student {
  idInscripcion: number;
  idAlumno?: number;
  matricula: string;
  nombre: string;
  asistencia: number | null;
  unidades: UnitGrades;
  unidadesExtra?: UnitGrades;
  resumen?: StudentSummary;
  recuperaciones?: UnitGrades;
  calificacionFinal?: Grade;
  extra?: Grade;
  historialSemestres?: number[];
  asistenciaDetalle?: { presentes: number; ausencias: number };
}

export type ImportedStudent = Omit<Student, "idInscripcion" | "idAlumno" | "resumen">;

export interface StudentInput {
  matricula: string;
  nombre: string;
  unidades: UnitGrades;
  asistencia: Grade;
}
