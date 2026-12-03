import type { Course } from "@/interfaces/course.interface";
import type {
  DashboardSummary,
  PriorityAction,
  RiskRow,
  RiskSummary,
  UnitDistribution,
} from "@/interfaces/analytics.interface";
import type { Student } from "@/interfaces/student.interface";
import {
  CRITICAL_ATTENDANCE,
  LOW_AVERAGE,
  PASSING_GRADE,
  failedUnits,
  gradeBand,
  hasDecliningTrend,
  isCriticalAttendance,
  riskLevel,
  studentAverage,
  studentStatus,
} from "./academic";
import { percent, pluralize } from "./formatters";

export function unitName(course: Pick<Course, "unitNames">, index: number): string {
  const name = course.unitNames[index];
  return name ? `Unidad ${index + 1} · ${name}` : `Unidad ${index + 1}`;
}

/** Resumen del Panel general. Usa el resumen precalculado (backend/demo) si existe; si no, lo calcula. */
export function buildDashboardSummary(course: Course): DashboardSummary {
  if (course.resumenPrecalculado) return course.resumenPrecalculado;

  const students = course.students;
  const total = students.length;

  const averages = students.map(studentAverage).filter((a): a is number => a !== null);
  const promedio = averages.length ? averages.reduce((s, a) => s + a, 0) / averages.length : null;

  const statuses = students.map(studentStatus);
  const enRegla = statuses.filter((s) => s === "enRegla").length;
  const enRiesgo = statuses.filter((s) => s === "enRiesgo").length;
  const reprobados = statuses.filter((s) => s === "reprobado").length;

  const porUnidad: UnitDistribution[] = [0, 1, 2].map((i) => {
    const grades = students.map((s) => s.unidades[i]).filter((g): g is number => g !== null);
    const bands = grades.map(gradeBand);
    return {
      unidad: `Unidad ${i + 1}`,
      aprobados: bands.filter((b) => b === "aprobado").length,
      regulares: bands.filter((b) => b === "regular").length,
      reprobados: bands.filter((b) => b === "reprobado").length,
    };
  });

  const reprobacionPorUnidad = [0, 1, 2]
    .filter((i) => students.some((s) => s.unidades[i] !== null))
    .map((i) => ({
      etiqueta: unitName(course, i),
      porcentaje: percent(porUnidad[i].reprobados, total),
      index: i,
    }))
    .sort((a, b) => b.porcentaje - a.porcentaje)
    .map(({ etiqueta, porcentaje }) => ({ etiqueta, porcentaje }));

  const acciones: PriorityAction[] = [];
  const criticalAttendance = students.filter(isCriticalAttendance).length;
  if (criticalAttendance > 0) {
    acciones.push({
      id: "asistencia",
      severity: "bad",
      title: `${pluralize(criticalAttendance, "alumno", "alumnos")} con ausencias críticas`,
      detail: `Asistencia menor al ${CRITICAL_ATTENDANCE}%`,
    });
  }
  const worstUnit = [0, 1, 2]
    .map((i) => ({ i, n: porUnidad[i].reprobados }))
    .sort((a, b) => b.n - a.n)[0];
  if (worstUnit && worstUnit.n > 0) {
    acciones.push({
      id: "unidad",
      severity: "warn",
      title: `${worstUnit.n} ${worstUnit.n === 1 ? "alumno reprobó" : "alumnos reprobaron"} Unidad ${worstUnit.i + 1}`,
      detail: "Programar sesión de reforzamiento",
    });
  }
  acciones.push({
    id: "enRegla",
    severity: "ok",
    title: `${pluralize(enRegla, "alumno", "alumnos")} en regla`,
    detail: "Sin acciones requeridas",
  });

  const pendientes = acciones
    .filter((a) => a.severity !== "ok")
    .reduce((sum, a) => sum + Number(a.title.split(" ")[0]), 0);

  return {
    total,
    promedio,
    tendencia: null,
    enRiesgo,
    favorables: enRegla,
    estatus: {
      enRegla: percent(enRegla, total),
      enRiesgo: percent(enRiesgo, total),
      reprobados: percent(reprobados, total),
    },
    porUnidad,
    reprobacionPorUnidad,
    acciones,
    pendientes,
  };
}

export function buildRiskRows(students: Student[]): RiskRow[] {
  return students.map((student) => ({
    student,
    riesgo: riskLevel(student),
    promedio: studentAverage(student),
    reprobadas: failedUnits(student),
  }));
}

export function buildRiskSummary(students: Student[]): RiskSummary {
  const rows = buildRiskRows(students);
  const order = { alto: 0, medio: 1, bajo: 2 } as const;

  const requierenAtencion = rows
    .filter((r) => r.riesgo !== "bajo")
    .sort(
      (a, b) =>
        order[a.riesgo] - order[b.riesgo] || (a.promedio ?? 101) - (b.promedio ?? 101),
    );

  return {
    alto: rows.filter((r) => r.riesgo === "alto").length,
    medio: rows.filter((r) => r.riesgo === "medio").length,
    asistenciaCritica: students.filter(isCriticalAttendance).length,
    unidadesReprobadas: rows.reduce((sum, r) => sum + r.reprobadas, 0),
    factores: [
      { etiqueta: "Calificación baja", valor: rows.filter((r) => r.promedio !== null && r.promedio < LOW_AVERAGE).length },
      { etiqueta: "Asistencia crítica", valor: students.filter(isCriticalAttendance).length },
      { etiqueta: "Unidades reprobadas", valor: rows.filter((r) => r.reprobadas > 0).length },
      { etiqueta: "Tendencia descendente", valor: students.filter(hasDecliningTrend).length },
    ],
    requierenAtencion,
  };
}

/** Texto de la "Recomendación de intervención" de la ficha. `null` si no hay nada que recomendar. */
export function buildRecommendation(student: Student, course: Course): string | null {
  const failedIdx = student.unidades
    .map((g, i) => (g !== null && g < PASSING_GRADE ? i : -1))
    .filter((i) => i >= 0);
  const declining = hasDecliningTrend(student);
  const lowAttendance = isCriticalAttendance(student);
  if (!failedIdx.length && !declining && !lowAttendance) return null;

  const parts: string[] = [];
  if (declining) parts.push("presenta una disminución sostenida");
  if (failedIdx.length) {
    const units = failedIdx.map((i) => {
      const name = course.unitNames[i];
      return name ? `Unidad ${i + 1} (${name})` : `Unidad ${i + 1}`;
    });
    parts.push(`falla en ${units.join(" y ")}`);
  }
  if (lowAttendance) parts.push(`tiene asistencia por debajo del ${CRITICAL_ATTENDANCE}%`);

  return `el alumno ${parts.join(" y ")}. Se recomienda canalización a Tutoría de Mecatrónica.`;
}

/** Factor que se envía en una alerta de riesgo (el backend exige `factorPrincipal`). */
export function mainRiskFactor(student: Student): string {
  if (failedUnits(student) > 0) return "Unidades reprobadas";
  if (isCriticalAttendance(student)) return "Asistencia crítica";
  if (hasDecliningTrend(student)) return "Tendencia descendente";
  return "Calificación baja";
}
