export type UserRole = "Docente";

export interface LoginCredentials {
  email: string;
  password: string;
  role: UserRole;
}

export interface RegisterPayload {
  nombre: string;
  email: string;
  departamento: string;
  password: string;
}

export interface AuthSession {
  idUsuario: number;
  nombre: string;
  email: string;
  role: UserRole;
}
