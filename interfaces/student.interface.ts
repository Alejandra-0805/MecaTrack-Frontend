export type RiskLevel = "bajo" | "medio" | "alto";
export type StudentStatus = "enRegla" | "enRiesgo" | "reprobado";
export type Grade = number | null;

/** Calificaciones de las tres unidades (C 1, C 2, C 3 en el acta de Excel). */
export type UnitGrades = [Grade, Grade, Grade];

/** Resumen que calcula el backend. */
export interface StudentSummary {
  promedio: number;
  reprobadas: number;
  riesgo: RiskLevel;
}

export interface Student {
  /** Identificador de la inscripción del alumno en el grupo (el backend usa este id en sus rutas). */
  idInscripcion: number;
  idAlumno?: number;
  matricula: string;
  nombre: string;
  /** Porcentaje de asistencia (0-100). `null` cuando el archivo no lo incluye. */
  asistencia: number | null;
  /** Unidades 1 a 3. */
  unidades: UnitGrades;
  /** Unidades 4 a 6 que devuelve el backend (materias de más de 3 unidades). Se reenvían al editar para no perderlas. */
  unidadesExtra?: UnitGrades;
  /** Si existe, tiene prioridad sobre el cálculo local (promedio, reprobadas y riesgo del backend). */
  resumen?: StudentSummary;
  /** REC 1-3 del acta. Se conservan pero aún no intervienen en los cálculos (regla por validar). */
  recuperaciones?: UnitGrades;
  calificacionFinal?: Grade;
  extra?: Grade;
  /** Promedio general por semestre (1° a 7°). Solo en modo demo. */
  historialSemestres?: number[];
  asistenciaDetalle?: { presentes: number; ausencias: number };
}

/** Alumno tal como sale de un archivo importado: aún no tiene ids del sistema. */
export type ImportedStudent = Omit<Student, "idInscripcion" | "idAlumno" | "resumen">;

/** Datos que captura el formulario de alta/edición. */
export interface StudentInput {
  matricula: string;
  nombre: string;
  unidades: UnitGrades;
  asistencia: Grade;
}
