import type { Grade, RiskLevel, Student, StudentStatus } from "@/interfaces/student.interface";

export const MIN_GRADE = 10;
export const MAX_GRADE = 100;
export const PASSING_GRADE = 70;
export const GOOD_GRADE = 80;
export const CRITICAL_ATTENDANCE = 80;
export const LOW_AVERAGE = 80;

export type GradeBand = "aprobado" | "regular" | "reprobado";

export function gradeBand(grade: number): GradeBand {
  if (grade < PASSING_GRADE) return "reprobado";
  if (grade < GOOD_GRADE) return "regular";
  return "aprobado";
}

export type Gradable = Pick<Student, "unidades" | "resumen">;

export function presentGrades(student: Gradable): number[] {
  return student.unidades.filter((g): g is number => typeof g === "number");
}

export function studentAverage(student: Gradable): number | null {
  if (student.resumen) return student.resumen.promedio;
  const grades = presentGrades(student);
  if (grades.length === 0) return null;
  return grades.reduce((sum, g) => sum + g, 0) / grades.length;
}

export function failedUnits(student: Gradable): number {
  if (student.resumen) return student.resumen.reprobadas;
  return presentGrades(student).filter((g) => g < PASSING_GRADE).length;
}

export function riskLevel(student: Gradable): RiskLevel {
  if (student.resumen) return student.resumen.riesgo;
  const failed = failedUnits(student);
  const avg = studentAverage(student);
  if (failed >= 2) return "alto";
  if (failed === 1 || (avg !== null && avg < LOW_AVERAGE)) return "medio";
  return "bajo";
}

export function studentStatus(student: Gradable): StudentStatus {
  const avg = studentAverage(student);
  if (avg !== null && avg < PASSING_GRADE) return "reprobado";
  return riskLevel(student) === "bajo" ? "enRegla" : "enRiesgo";
}

export function isCriticalAttendance(student: Pick<Student, "asistencia">): boolean {
  return student.asistencia !== null && student.asistencia < CRITICAL_ATTENDANCE;
}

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
