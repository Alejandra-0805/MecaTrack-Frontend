import type { Course } from "@/interfaces/course.interface";
import type { ParsedGradesSheet } from "@/interfaces/import.interface";
import type { Student } from "@/interfaces/student.interface";
import { DEMO_COURSE } from "@/mocks/courses.mock";
import { clone, delay } from "@/utils/async";





let courses: Course[] = [clone(DEMO_COURSE)];

function touch(course: Course): Course {
  
  return { ...course, resumenPrecalculado: undefined };
}

export async function getCourses(): Promise<Course[]> {
  await delay(350);
  return clone(courses);
}

export async function addStudent(courseId: string, student: Student): Promise<Course[]> {
  await delay();
  const course = courses.find((c) => c.id === courseId);
  if (!course) throw new Error("El grupo seleccionado ya no existe.");
  if (course.students.some((s) => s.matricula === student.matricula)) {
    throw new Error("Ya existe un alumno con esa matrícula.");
  }
  courses = courses.map((c) =>
    c.id === courseId ? touch({ ...c, students: [...c.students, student] }) : c,
  );
  return clone(courses);
}

export async function updateStudent(courseId: string, matricula: string, student: Student): Promise<Course[]> {
  await delay();
  const course = courses.find((c) => c.id === courseId);
  if (!course) throw new Error("El grupo seleccionado ya no existe.");
  if (
    student.matricula !== matricula &&
    course.students.some((s) => s.matricula === student.matricula)
  ) {
    throw new Error("Ya existe un alumno con esa matrícula.");
  }
  courses = courses.map((c) =>
    c.id === courseId
      ? touch({ ...c, students: c.students.map((s) => (s.matricula === matricula ? { ...s, ...student } : s)) })
      : c,
  );
  return clone(courses);
}


export async function importCourse(parsed: ParsedGradesSheet): Promise<{ courses: Course[]; courseId: string }> {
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
    students: parsed.alumnos,
    origen: "importado",
  };

  courses = existing ? courses.map((c) => (c.id === id ? imported : c)) : [...courses, imported];
  return { courses: clone(courses), courseId: id };
}
