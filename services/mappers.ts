import type {
  AlumnoAtencionResponse,
  AlumnoFichaResponse,
  AlumnoResumenResponse,
  IndicadoresRiesgoResponse,
  MateriaCargaResponse,
  PanelRendimientoResponse,
  PerfilResponse,
} from "@/lib/api";
import { DEFAULT_PROGRAMA } from "@/lib/config";
import type { ActionSeverity, DashboardSummary, RiskRow, RiskSummary } from "@/interfaces/analytics.interface";
import type { AlertWeek, Course } from "@/interfaces/course.interface";
import type { StudentDetail } from "@/interfaces/gateway.interface";
import type { RiskLevel, Student } from "@/interfaces/student.interface";
import type { Teacher } from "@/interfaces/teacher.interface";
import { normalizeText } from "@/utils/formatters";

/* Conversión de las respuestas del backend (DTO) a los modelos que usa la interfaz. */

export function toRiskLevel(nivel: string | null | undefined): RiskLevel {
  const n = normalizeText(nivel);
  return n === "ALTO" ? "alto" : n === "MEDIO" ? "medio" : "bajo";
}

export const toNivelRiesgo = (level: RiskLevel) => (level === "alto" ? "Alto" : level === "medio" ? "Medio" : "Bajo") as
  | "Alto"
  | "Medio"
  | "Bajo";

/**
 * La severidad de una acción es texto libre en la base de datos y su vocabulario no está documentado.
 * Se interpreta de forma tolerante; lo desconocido se muestra como informativo (verde).
 */
export function toSeverity(severidad: string | null | undefined): ActionSeverity {
  const s = normalizeText(severidad);
  if (/ALT|CRIT|ROJ|DANGER|BAD|URGEN/.test(s)) return "bad";
  if (/MED|WARN|AMAR|ADVERT|MODER/.test(s)) return "warn";
  return "ok";
}

export function mapStudent(r: AlumnoResumenResponse): Student {
  return {
    idInscripcion: r.idInscripcion,
    idAlumno: r.idAlumno,
    matricula: r.matricula,
    nombre: r.nombreCompleto,
    asistencia: r.asistenciaPorcentaje,
    unidades: [r.unidad1 ?? null, r.unidad2 ?? null, r.unidad3 ?? null],
    unidadesExtra: [r.unidad4 ?? null, r.unidad5 ?? null, r.unidad6 ?? null],
    resumen: { promedio: r.promedioParcial, reprobadas: r.unidadesReprobadas, riesgo: toRiskLevel(r.nivelRiesgo) },
  };
}

export function mapPanel(r: PanelRendimientoResponse): DashboardSummary {
  const acciones = r.accionesPrioritarias
    .filter((a) => !a.resuelta)
    .map((a) => ({ id: String(a.idAccion), severity: toSeverity(a.severidad), title: a.titulo, detail: a.descripcion }));

  return {
    total: r.totalAlumnos,
    promedio: r.promedioGeneral,
    tendencia: null, // el backend no entrega la comparación con el periodo anterior
    enRiesgo: r.alumnosEnRiesgo,
    favorables: r.regularesDestacados,
    estatus: { enRegla: r.porcentajeEnRegla, enRiesgo: r.porcentajeEnRiesgo, reprobados: r.porcentajeReprobados },
    porUnidad: r.distribucionPorUnidad.map((d) => ({
      unidad: `Unidad ${d.numeroUnidad}`,
      aprobados: d.aprobados,
      regulares: d.regulares,
      reprobados: d.reprobados,
    })),
    reprobacionPorUnidad: r.unidadesMayorReprobacion.map((u) => ({
      etiqueta: u.nombreTema ? `Unidad ${u.numeroUnidad} · ${u.nombreTema}` : `Unidad ${u.numeroUnidad}`,
      porcentaje: u.porcentajeReprobacion,
    })),
    acciones,
    pendientes: acciones.filter((a) => a.severity !== "ok").length,
  };
}

function mapAtencion(a: AlumnoAtencionResponse): RiskRow {
  const riesgo = toRiskLevel(a.nivelRiesgo);
  return {
    student: {
      idInscripcion: a.idInscripcion,
      idAlumno: a.idAlumno,
      matricula: a.matricula,
      nombre: a.nombreCompleto,
      asistencia: a.asistenciaPorcentaje,
      unidades: [null, null, null],
      resumen: { promedio: a.promedio, reprobadas: a.unidadesReprobadas, riesgo },
    },
    riesgo,
    promedio: a.promedio,
    reprobadas: a.unidadesReprobadas,
  };
}

export function mapRisk(r: IndicadoresRiesgoResponse): { riesgo: RiskSummary; historial: AlertWeek[] } {
  return {
    riesgo: {
      alto: r.riesgoAltoCount,
      medio: r.riesgoMedioCount,
      asistenciaCritica: r.asistenciaCriticaCount,
      unidadesReprobadas: r.unidadesReprobadasTotal,
      factores: r.factoresRiesgo.map((f) => ({ etiqueta: f.factor, valor: f.alumnosAfectados })),
      requierenAtencion: r.alumnosAtencion.map(mapAtencion),
    },
    historial: r.evolucionSemanal.map((w) => ({ semana: w.etiquetaSemana, alto: w.riesgoAlto, medio: w.riesgoMedio })),
  };
}

export function mapTeacher(r: PerfilResponse): Teacher {
  return {
    idUsuario: r.idUsuario,
    nombre: r.nombreCompleto,
    correo: r.correoAcademico,
    departamento: r.departamento ?? "",
    rol: r.rol,
    cuentaVerificada: r.cuentaVerificada,
    periodoActivo: r.periodoActivo,
    carrera: DEFAULT_PROGRAMA,
    alertasAbiertas: r.alertasAbiertas,
    carga: r.cargaAcademica.map((c) => ({ materia: c.nombreMateria, grupo: c.grupoSemestre, alumnos: c.totalAlumnos })),
  };
}

export function mapCourseShell(c: MateriaCargaResponse, periodo: string): Course {
  return {
    id: String(c.idMateriaGrupo),
    idMateriaGrupo: c.idMateriaGrupo,
    programa: DEFAULT_PROGRAMA,
    materia: c.nombreMateria,
    grupo: c.grupoSemestre,
    periodo,
    unitNames: [],
    students: [],
    origen: "api",
  };
}

export function mapDetail(f: AlumnoFichaResponse): StudentDetail {
  const riesgo = toRiskLevel(f.nivelRiesgo);
  return {
    idInscripcion: f.idInscripcion,
    matricula: f.matricula,
    nombre: f.nombreCompleto,
    grupo: f.grupoSemestre,
    programa: f.carrera || DEFAULT_PROGRAMA,
    periodo: f.periodoNombre,
    riesgo,
    promedio: f.promedioGeneral,
    asistencia: f.asistenciaPorcentaje,
    presentes: f.totalAsistencias,
    ausencias: f.totalAusencias,
    recomendacion: riesgo === "bajo" ? null : f.recomendacionIntervencion,
    trayectoria: f.trayectoria.map((t) => ({ semestre: t.numeroSemestre, promedio: t.promedioSemestre })),
  };
}
