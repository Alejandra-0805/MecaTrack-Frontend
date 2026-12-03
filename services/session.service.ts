import type { AuthSession } from "@/interfaces/auth.interface";

/**
 * Sesión del navegador. El backend aún no emite token, así que solo se guarda quién inició sesión
 * (idUsuario) para pedir sus datos. Esto NO protege los datos: eso debe hacerlo el servidor.
 */
const KEY = "mecatrack.session";

export function loadSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<AuthSession>) : null;
    return parsed && typeof parsed.idUsuario === "number" ? (parsed as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    /* almacenamiento bloqueado: la sesión vive solo en memoria */
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nada que limpiar */
  }
}
