import type { AuthSession } from "./auth.interface";
import type { Course } from "./course.interface";
import type { ParsedGradesSheet } from "./import.interface";
import type { RiskLevel, Student, StudentInput } from "./student.interface";

export interface FollowUpInput {
  tipo: string;
  notas: string;
}

/** Datos de la ficha de un alumno, ya normalizados para la pantalla. */
export interface StudentDetail {
  idInscripcion: number;
  matricula: string;
  nombre: string;
  grupo: string;
  programa: string;
  periodo: string;
  riesgo: RiskLevel;
  promedio: number | null;
  asistencia: number | null;
  presentes: number | null;
  ausencias: number | null;
  /** `null` cuando no hay nada que recomendar (riesgo bajo). */
  recomendacion: string | null;
  trayectoria: { semestre: number; promedio: number }[];
}

export interface ImportRequest {
  parsed: ParsedGradesSheet;
  fileName: string;
  /** Grupo destino. Si falta, se busca/crea el grupo con la asignatura y el grupo que indica el archivo. */
  destino?: Course;
}

/** Datos para crear una materia/grupo nuevo. */
export interface CourseInput {
  materia: string;
  grupo: string;
}

/** Contrato común de los datos académicos: lo implementan el modo demo (mock) y el modo API. */
export interface CoursesGateway {
  /** Grupos del docente. En modo API son «cascarones»: aún sin alumnos ni resúmenes. */
  list(session: AuthSession | null): Promise<Course[]>;
  /** Completa un grupo con sus alumnos, resumen del panel e indicadores de riesgo. */
  loadDetails(course: Course): Promise<Course>;
  /** Crea la materia/grupo del docente (o devuelve el existente). */
  createCourse(input: CourseInput, session: AuthSession | null): Promise<{ courseId: string }>;
  addStudent(course: Course, input: StudentInput): Promise<void>;
  updateStudent(course: Course, student: Student, input: StudentInput): Promise<void>;
  importFile(request: ImportRequest, session: AuthSession | null): Promise<{ courseId: string }>;
  getStudentDetail(course: Course, idInscripcion: number): Promise<StudentDetail>;
  sendAlert(
    course: Course,
    student: Student,
    alert: { nivel: RiskLevel; factor: string; recomendacion?: string },
    session: AuthSession | null,
  ): Promise<void>;
  registerFollowUp(student: Student, input: FollowUpInput, session: AuthSession | null): Promise<void>;
  registerReport(course: Course, student: Student | null, tipo: string, session: AuthSession | null): Promise<void>;
}
