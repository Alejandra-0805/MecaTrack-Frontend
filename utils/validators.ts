import { MAX_GRADE, MIN_GRADE } from "./academic";

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return "Ingresa tu correo académico.";
  if (!EMAIL_RE.test(value.trim())) return "Escribe un correo válido.";
}

export function validatePassword(value: string, min = 6): string | undefined {
  if (!value) return "Ingresa tu contraseña.";
  if (value.length < min) return `Debe tener al menos ${min} caracteres.`;
}

export function validateRequired(value: string, label: string): string | undefined {
  if (!value.trim()) return `${label} es obligatorio.`;
}

export function validateMatricula(value: string): string | undefined {
  if (!value.trim()) return "La matrícula es obligatoria.";
  if (!/^\d{4,12}$/.test(value.trim())) return "Usa solo números (4 a 12 dígitos).";
}

/** Calificación opcional: vacío = sin capturar. Escala 10-100. */
export function validateGrade(value: string): string | undefined {
  if (value.trim() === "") return;
  const n = Number(value);
  if (!Number.isFinite(n)) return "Número inválido.";
  if (n < MIN_GRADE || n > MAX_GRADE) return `Entre ${MIN_GRADE} y ${MAX_GRADE}.`;
}

export function validateAttendance(value: string): string | undefined {
  if (value.trim() === "") return;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100) return "Entre 0 y 100.";
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}
