import { api } from "@/lib/api";
import type { AuthSession } from "@/interfaces/auth.interface";
import type { CoursesGateway } from "@/interfaces/gateway.interface";
import { buildImportPlan } from "@/lib/import/serverRules";
import { mapCourseShell, mapDetail, mapPanel, mapRisk, mapStudent, toNivelRiesgo } from "../mappers";
import { fetchPerfil } from "./profile";

const requireGroupId = (course: { idMateriaGrupo?: number }): number => {
  if (course.idMateriaGrupo === undefined) throw new Error("El grupo no tiene identificador en el servidor.");
  return course.idMateriaGrupo;
};

const requireSession = (session: AuthSession | null): AuthSession => {
  if (!session) throw new Error("Tu sesión expiró. Inicia sesión de nuevo.");
  return session;
};

/** Implementación contra el backend REST. */
export const apiGateway: CoursesGateway = {
  async list(session) {
    if (!session) return [];
    const perfil = await fetchPerfil(session.idUsuario);
    return perfil.cargaAcademica.map((c) => mapCourseShell(c, perfil.periodoActivo));
  },

  async loadDetails(course) {
    const id = requireGroupId(course);
    const [panel, alumnos, riesgos] = await Promise.all([
      api.panel.getByGrupo(id),
      api.alumnos.listByGrupo(id),
      api.riesgos.getIndicadores(id),
    ]);
    const { riesgo, historial } = mapRisk(riesgos);
    return {
      ...course,
      unitNames: panel.distribucionPorUnidad.map((u) => u.nombreTema),
      students: alumnos.map(mapStudent),
      resumenPrecalculado: mapPanel(panel),
      riesgoPrecalculado: riesgo,
      historialAlertas: historial,
    };
  },

  async createCourse(input, session) {
    const user = requireSession(session);
    const grupo = await api.grupos.crear({
      idUsuario: user.idUsuario,
      nombreMateria: input.materia.trim(),
      grupoSemestre: input.grupo.trim(),
    });
    return { courseId: String(grupo.idMateriaGrupo) };
  },

  async addStudent(course, input) {
    const [u1, u2, u3] = input.unidades;
    await api.alumnos.addManual({
      matricula: input.matricula,
      nombreCompleto: input.nombre,
      idMateriaGrupo: requireGroupId(course),
      unidad1: u1,
      unidad2: u2,
      unidad3: u3,
      asistenciaPorcentaje: input.asistencia,
    });
  },

  async updateStudent(_course, student, input) {
    const [u1, u2, u3] = input.unidades;
    // El servidor solo permite cambiar calificaciones y asistencia (no matrícula ni nombre).
    // Recalcula promedio y riesgo con las unidades que recibe, así que se reenvían también las unidades 4 a 6.
    const [u4, u5, u6] = student.unidadesExtra ?? [null, null, null];
    await api.alumnos.updateCalificaciones(student.idInscripcion, {
      unidad1: u1,
      unidad2: u2,
      unidad3: u3,
      unidad4: u4,
      unidad5: u5,
      unidad6: u6,
      asistenciaPorcentaje: input.asistencia,
    });
  },

  async importFile({ parsed, fileName, destino }, session) {
    const user = requireSession(session);
    const { filas } = buildImportPlan(parsed.alumnos);
    if (filas.length === 0) {
      throw new Error("El archivo no trae alumnos con matrícula y nombre.");
    }
    const { asignatura, grupo, programa } = parsed.meta;
    if (!destino && (!asignatura?.trim() || !grupo?.trim())) {
      throw new Error("El archivo no indica la asignatura y el grupo: elige un grupo existente o créalo primero.");
    }
    const resp = await api.importacion.confirmar({
      idUsuario: user.idUsuario,
      // Con destino se importa ahí; sin destino el servidor busca o crea la materia/grupo del archivo.
      ...(destino
        ? { idMateriaGrupo: requireGroupId(destino) }
        : { nombreMateria: asignatura!.trim(), grupoSemestre: grupo!.trim(), carrera: programa?.trim() || undefined }),
      nombreArchivo: fileName,
      formatoArchivo: fileName.toLowerCase().endsWith(".csv") ? "CSV" : "XLSX",
      filas,
    });
    return { courseId: String(resp.idMateriaGrupo) };
  },

  async getStudentDetail(_course, idInscripcion) {
    return mapDetail(await api.alumnos.getFicha(idInscripcion));
  },

  async sendAlert(_course, student, alert, session) {
    await api.riesgos.enviarAlerta({
      idInscripcion: student.idInscripcion,
      idUsuarioEmisor: session?.idUsuario,
      nivelRiesgo: toNivelRiesgo(alert.nivel),
      factorPrincipal: alert.factor,
      recomendacion: alert.recomendacion,
    });
  },

  async registerFollowUp(student, input, session) {
    await api.alumnos.registrarSeguimiento(student.idInscripcion, {
      idUsuarioDocente: requireSession(session).idUsuario,
      tipoSeguimiento: input.tipo,
      notas: input.notas,
    });
  },

  async registerReport(course, student, tipo, session) {
    await api.riesgos.registrarReporte({
      idUsuario: requireSession(session).idUsuario,
      idMateriaGrupo: course.idMateriaGrupo,
      idAlumno: student?.idAlumno,
      tipoReporte: tipo,
    });
  },
};
