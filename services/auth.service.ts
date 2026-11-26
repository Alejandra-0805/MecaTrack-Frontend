import type { AuthSession, LoginCredentials, RegisterPayload } from "@/interfaces/auth.interface";
import { delay } from "@/utils/async";





export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  await delay();
  return { nombre: "Dr. Roberto Gómez", email: credentials.email, role: credentials.role };
}

export async function register(payload: RegisterPayload): Promise<AuthSession> {
  await delay();
  return { nombre: payload.nombre, email: payload.email, role: "Docente" };
}
