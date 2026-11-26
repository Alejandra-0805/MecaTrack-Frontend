import type { Teacher } from "@/interfaces/teacher.interface";
import { DEMO_TEACHER } from "@/mocks/teacher.mock";
import { clone, delay } from "@/utils/async";


let teacher: Teacher = clone(DEMO_TEACHER);

export async function getTeacher(): Promise<Teacher> {
  await delay(250);
  return clone(teacher);
}

export async function updateTeacher(patch: Partial<Teacher>): Promise<Teacher> {
  await delay();
  teacher = { ...teacher, ...patch };
  return clone(teacher);
}
