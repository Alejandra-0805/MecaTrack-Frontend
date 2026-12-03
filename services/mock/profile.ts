import type { Teacher } from "@/interfaces/teacher.interface";
import { DEMO_TEACHER } from "@/mocks/teacher.mock";
import { clone, delay } from "@/utils/async";

/** MODO DEMO: perfil en memoria. */
let teacher: Teacher = clone(DEMO_TEACHER);

export async function getTeacher(_idUsuario: number): Promise<Teacher> {
  await delay(250);
  return clone(teacher);
}

export async function updateTeacher(_idUsuario: number, next: Teacher): Promise<Teacher> {
  await delay();
  teacher = { ...teacher, ...next };
  return clone(teacher);
}
