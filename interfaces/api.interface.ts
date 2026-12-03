/** Forma genérica de error que expondrá `lib/api.ts`. El contrato real depende del backend (aún no existe). */
export interface ApiErrorBody {
  message?: string;
  [key: string]: unknown;
}
