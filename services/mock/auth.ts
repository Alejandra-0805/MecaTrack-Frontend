import type { AuthSession, LoginCredentials, RegisterPayload } from "@/interfaces/auth.interface";
import { delay } from "@/utils/async";
import { updateTeacher } from "./profile";
import { DEMO_TEACHER } from "@/mocks/teacher.mock";

/** MODO DEMO: acepta cualquier credencial que haya pasado la validación del formulario. */
export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  await delay();
  return { idUsuario: 0, nombre: DEMO_TEACHER.nombre, email: credentials.email, role: credentials.role };
}

export async function register(payload: RegisterPayload): Promise<AuthSession> {
  await delay();
  // La cuenta recién creada pasa a ser el perfil visible en la app demo.
  await updateTeacher(0, { ...DEMO_TEACHER, nombre: payload.nombre, correo: payload.email, departamento: payload.departamento });
  return { idUsuario: 0, nombre: payload.nombre, email: payload.email, role: "Docente" };
}
