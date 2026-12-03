import type { AuthSession } from "@/interfaces/auth.interface";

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
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
  }
}
