import type { AuthSession } from "./auth.interface";
import type { Course } from "./course.interface";
import type { ParsedGradesSheet } from "./import.interface";
import type { RiskLevel, Student, StudentInput } from "./student.interface";

export interface FollowUpInput {
  tipo: string;
  notas: string;
}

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
  recomendacion: string | null;
  trayectoria: { semestre: number; promedio: number }[];
}

export interface ImportRequest {
  parsed: ParsedGradesSheet;
  fileName: string;
  destino?: Course;
}

export interface CourseInput {
  materia: string;
  grupo: string;
}

export interface CoursesGateway {
  list(session: AuthSession | null): Promise<Course[]>;
  loadDetails(course: Course): Promise<Course>;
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
