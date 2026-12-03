/**
 * Modo de datos.
 *  - NEXT_PUBLIC_USE_MOCKS=true  → modo demo: datos de prueba en memoria, sin backend ni login real.
 *  - cualquier otro valor        → modo API: todo va al backend (NEXT_PUBLIC_API_URL).
 * Es una variable de compilación: al cambiarla hay que reiniciar `npm run dev` o volver a hacer `npm run build`.
 */
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

/** El backend no guarda la carrera del docente; MecaTrack es del programa de Mecatrónica. */
export const DEFAULT_PROGRAMA = "Ingeniería en Mecatrónica";
