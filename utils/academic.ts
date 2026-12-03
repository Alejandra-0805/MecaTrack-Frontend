import type { Grade, RiskLevel, Student, StudentStatus } from "@/interfaces/student.interface";

/* ──────────────────────────────────────────────────────────────
   Reglas académicas — ÚNICA fuente de verdad.
   ✔ Confirmadas por el cliente: escala 10-100, aprobatoria 70 (69 a 10 = reprobatoria).
   ⚠ Propuestas pendientes de validar: las marcadas con (PROPUESTA).
   ────────────────────────────────────────────────────────────── */
export const MIN_GRADE = 10;
export const MAX_GRADE = 100;
export const PASSING_GRADE = 70;
/** (PROPUESTA) Desde aquí una calificación se considera "aprobado"; entre 70 y 79 es "regular". */
export const GOOD_GRADE = 80;
/** (PROPUESTA) Asistencia menor a este porcentaje es "crítica" (el PDF usa 80% en Indicadores y 70% en el Panel). */
export const CRITICAL_ATTENDANCE = 80;
/** (PROPUESTA) Promedio menor a este valor cuenta como "calificación baja" en Indicadores. */
export const LOW_AVERAGE = 80;

export type GradeBand = "aprobado" | "regular" | "reprobado";

export function gradeBand(grade: number): GradeBand {
  if (grade < PASSING_GRADE) return "reprobado";
  if (grade < GOOD_GRADE) return "regular";
  return "aprobado";
}

/** Lo mínimo que necesitan los cálculos: sirve tanto para alumnos del sistema como para filas de un archivo. */
export type Gradable = Pick<Student, "unidades" | "resumen">;

export function presentGrades(student: Gradable): number[] {
  return student.unidades.filter((g): g is number => typeof g === "number");
}

/** Promedio parcial: media de las unidades capturadas. `null` si no hay ninguna. */
export function studentAverage(student: Gradable): number | null {
  if (student.resumen) return student.resumen.promedio; // dato del backend
  const grades = presentGrades(student);
  if (grades.length === 0) return null;
  return grades.reduce((sum, g) => sum + g, 0) / grades.length;
}

export function failedUnits(student: Gradable): number {
  if (student.resumen) return student.resumen.reprobadas;
  return presentGrades(student).filter((g) => g < PASSING_GRADE).length;
}

/**
 * (PROPUESTA) Nivel de riesgo, inferido de los seis alumnos del PDF:
 * alto = 2+ unidades reprobadas · medio = 1 reprobada o promedio < 80 · bajo = resto.
 */
export function riskLevel(student: Gradable): RiskLevel {
  if (student.resumen) return student.resumen.riesgo;
  const failed = failedUnits(student);
  const avg = studentAverage(student);
  if (failed >= 2) return "alto";
  if (failed === 1 || (avg !== null && avg < LOW_AVERAGE)) return "medio";
  return "bajo";
}

/** (PROPUESTA) Reprobado = promedio < 70 · En riesgo = riesgo medio/alto aún aprobando · En regla = riesgo bajo. */
export function studentStatus(student: Gradable): StudentStatus {
  const avg = studentAverage(student);
  if (avg !== null && avg < PASSING_GRADE) return "reprobado";
  return riskLevel(student) === "bajo" ? "enRegla" : "enRiesgo";
}

export function isCriticalAttendance(student: Pick<Student, "asistencia">): boolean {
  return student.asistencia !== null && student.asistencia < CRITICAL_ATTENDANCE;
}

/** Tendencia descendente: los últimos tres promedios semestrales bajan de forma estricta. */
export function hasDecliningTrend(student: Pick<Student, "historialSemestres">): boolean {
  const h = student.historialSemestres;
  if (!h || h.length < 3) return false;
  const [a, b, c] = h.slice(-3);
  return a > b && b > c;
}

export function formatAverage(value: number | null, decimals = 0): string {
  return value === null ? "—" : value.toFixed(decimals);
}

export function formatGrade(grade: Grade): string {
  return grade === null ? "—" : String(grade);
}
