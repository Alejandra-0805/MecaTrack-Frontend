import type { Course } from "@/interfaces/course.interface";
import type { CoursesGateway, StudentDetail } from "@/interfaces/gateway.interface";
import type { ImportedStudent, Student } from "@/interfaces/student.interface";
import { DEMO_COURSE } from "@/mocks/courses.mock";
import { buildRecommendation } from "@/utils/analytics";
import { riskLevel, studentAverage } from "@/utils/academic";
import { clone, delay } from "@/utils/async";

/**
 * MODO DEMO (NEXT_PUBLIC_USE_MOCKS=true): datos en memoria; se pierden al recargar.
 * Cumple el mismo contrato que el backend (`CoursesGateway`).
 */
let courses: Course[] = [clone(DEMO_COURSE)];

const nextId = (list: Student[]) => list.reduce((max, s) => Math.max(max, s.idInscripcion), 0) + 1;

/** Al modificar alumnos, los resúmenes precalculados dejan de ser válidos. */
function touch(course: Course): Course {
  return { ...course, resumenPrecalculado: undefined, riesgoPrecalculado: undefined };
}

const withIds = (alumnos: ImportedStudent[]): Student[] =>
  alumnos.map((a, i) => ({ ...a, idInscripcion: i + 1 }));

export const mockGateway: CoursesGateway = {
  async list() {
    await delay(350);
    return clone(courses);
  },

  async loadDetails(course) {
    return courses.find((c) => c.id === course.id) ?? course;
  },

  async createCourse(input) {
    await delay();
    const materia = input.materia.trim();
    const grupo = input.grupo.trim();
    const existing = courses.find((c) => c.materia === materia && c.grupo === grupo);
    if (existing) return { courseId: existing.id };
    const course: Course = {
      id: `new-${Date.now()}`,
      programa: DEMO_COURSE.programa,
      materia,
      grupo,
      periodo: DEMO_COURSE.periodo,
      unitNames: [],
      students: [],
      origen: "demo",
    };
    courses = [...courses, course];
    return { courseId: course.id };
  },

  async addStudent(course, input) {
    await delay();
    const current = courses.find((c) => c.id === course.id);
    if (!current) throw new Error("El grupo seleccionado ya no existe.");
    if (current.students.some((s) => s.matricula === input.matricula)) {
      throw new Error("Ya existe un alumno con esa matrícula.");
    }
    const student: Student = { ...input, idInscripcion: nextId(current.students) };
    courses = courses.map((c) => (c.id === course.id ? touch({ ...c, students: [...c.students, student] }) : c));
  },

  async updateStudent(course, student, input) {
    await delay();
    const current = courses.find((c) => c.id === course.id);
    if (!current) throw new Error("El grupo seleccionado ya no existe.");
    if (input.matricula !== student.matricula && current.students.some((s) => s.matricula === input.matricula)) {
      throw new Error("Ya existe un alumno con esa matrícula.");
    }
    courses = courses.map((c) =>
      c.id === course.id
        ? touch({
            ...c,
            students: c.students.map((s) => (s.idInscripcion === student.idInscripcion ? { ...s, ...input } : s)),
          })
        : c,
    );
  },

  async importFile({ parsed }) {
    await delay(700);
    const { meta } = parsed;
    const materia = meta.asignatura?.trim() || "Materia importada";
    const grupo = meta.grupo?.trim() || "Sin grupo";
    const periodo = meta.periodo?.trim() || "Periodo sin indicar";

    const existing = courses.find((c) => c.materia === materia && c.grupo === grupo && c.periodo === periodo);
    const id = existing?.id ?? `imp-${Date.now()}`;
    const imported: Course = {
      id,
      programa: meta.programa?.trim() || DEMO_COURSE.programa,
      materia,
      grupo,
      periodo,
      tipoExamen: meta.tipoExamen,
      generacion: meta.generacion,
      unitNames: [],
      students: withIds(parsed.alumnos),
      origen: "importado",
    };
    courses = existing ? courses.map((c) => (c.id === id ? imported : c)) : [...courses, imported];
    return { courseId: id };
  },

  async getStudentDetail(course, idInscripcion): Promise<StudentDetail> {
    await delay(250);
    const student = courses.find((c) => c.id === course.id)?.students.find((s) => s.idInscripcion === idInscripcion);
    if (!student) throw new Error("No encontramos a este alumno en el grupo.");
    const riesgo = riskLevel(student);
    return {
      idInscripcion: student.idInscripcion,
      matricula: student.matricula,
      nombre: student.nombre,
      grupo: course.grupo,
      programa: course.programa,
      periodo: course.periodo,
      riesgo,
      promedio: studentAverage(student),
      asistencia: student.asistencia,
      presentes: student.asistenciaDetalle?.presentes ?? null,
      ausencias: student.asistenciaDetalle?.ausencias ?? null,
      recomendacion: buildRecommendation(student, course),
      trayectoria: (student.historialSemestres ?? []).map((promedio, i) => ({ semestre: i + 1, promedio })),
    };
  },

  async sendAlert() {
    await delay(300); // demo: no se guarda nada
  },
  async registerFollowUp() {
    await delay(300);
  },
  async registerReport() {
    await delay(150);
  },
};
