import { api, AuthResponse } from "@/lib/api";
import type { AuthSession, LoginCredentials, RegisterPayload } from "@/interfaces/auth.interface";

const toSession = (r: AuthResponse): AuthSession => ({
  idUsuario: r.idUsuario,
  nombre: r.nombreCompleto,
  email: r.correoAcademico,
  role: r.rol as AuthSession["role"],
});

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  return toSession(
    await api.auth.login({ correoAcademico: credentials.email, password: credentials.password, rol: credentials.role }),
  );
}

export async function register(payload: RegisterPayload): Promise<AuthSession> {
  return toSession(
    await api.auth.register({
      nombreCompleto: payload.nombre,
      correoAcademico: payload.email,
      departamento: payload.departamento,
      password: payload.password,
      rol: "Docente",
    }),
  );
}
