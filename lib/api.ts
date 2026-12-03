/**
 * Cliente HTTP de MecaTrack para el backend Spring Boot (mecatrack-backend).
 *
 * - Todas las rutas y tipos salen del código del backend (controladores *Routing y DTO *Request/*Response).
 * - Los componentes NO escriben URLs: usan `api.<módulo>.<acción>()` desde los servicios.
 * - La URL base sale de NEXT_PUBLIC_API_URL (en desarrollo, si falta, usa http://localhost:8080).
 *
 * ⚠ El backend actual NO emite token ni valida sesión: no hay encabezado Authorization que enviar.
 *   Cuando se agregue autenticación (p. ej. JWT) solo hay que añadir el encabezado en `request()`.
 */

/* ───────────────────────────── Configuración ───────────────────────────── */

const DEV_DEFAULT = "http://localhost:8080"; // puerto por defecto de Spring Boot
const RAW_BASE = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "production" ? "" : DEV_DEFAULT);
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

const DEFAULT_TIMEOUT_MS = 15_000;

/* ─────────────────────────────── Errores ───────────────────────────────── */

/** Cuerpo de error que devuelve GlobalExceptionHandler (record ErrorResponse). */
export interface BackendErrorBody {
  status: number;
  error: string;
  message: string;
  timestamp: string;
}

export class ApiError extends Error {
  /** Código HTTP. 0 = no hubo respuesta (sin conexión, CORS, tiempo agotado). */
  readonly status: number;
  readonly body?: BackendErrorBody;

  constructor(status: number, message: string, body?: BackendErrorBody) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

/* ───────────────────────────── Núcleo fetch ────────────────────────────── */

type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  /** Parámetros de query; los vacíos o nulos se omiten. */
  query?: Record<string, QueryValue>;
  /** Cuerpo JSON. */
  json?: unknown;
  /** Cuerpo multipart (no se fija Content-Type: el navegador agrega el boundary). */
  formData?: FormData;
  /** Para cancelar desde el componente (p. ej. al desmontar). */
  signal?: AbortSignal;
  timeoutMs?: number;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  if (!API_BASE_URL) {
    throw new ApiError(0, "Falta configurar NEXT_PUBLIC_API_URL: no se sabe dónde está el backend.");
  }
  const url = new URL(`${API_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export async function apiRequest<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", query, json, formData, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort);

  const headers: Record<string, string> = { Accept: "application/json" };
  let body: BodyInit | undefined;
  if (formData) {
    body = formData;
  } else if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), { method, headers, body, signal: controller.signal });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (signal?.aborted) throw err; // cancelación pedida por quien llama: no es un error de red
    throw new ApiError(
      0,
      timedOut
        ? "El servidor tardó demasiado en responder. Inténtalo de nuevo."
        : "No se pudo conectar con el servidor. Revisa tu conexión.",
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onExternalAbort);
  }

  // Los endpoints `void` responden 201/204 sin cuerpo.
  const text = await response.text();
  let parsed: unknown;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = undefined;
    }
  }

  if (!response.ok) {
    const errorBody = parsed as Partial<BackendErrorBody> | undefined;
    throw new ApiError(
      response.status,
      errorBody?.message || `Error ${response.status} del servidor.`,
      errorBody && typeof errorBody.status === "number" ? (errorBody as BackendErrorBody) : undefined,
    );
  }

  return parsed as T;
}

/* ───────────────────── Tipos del contrato (DTO del backend) ─────────────────────
 * BigDecimal → number · LocalDateTime → string ISO-8601 · record → interface.        */

export type NivelRiesgo = "Alto" | "Medio" | "Bajo";

// auth
export interface LoginRequest { correoAcademico: string; password: string; rol?: string }
export interface RegisterRequest { nombreCompleto: string; correoAcademico: string; departamento?: string; password: string; rol?: string }
export interface AuthResponse { idUsuario: number; nombreCompleto: string; correoAcademico: string; departamento: string | null; rol: string; mensaje: string }

// perfil
export interface MateriaCargaResponse { idMateriaGrupo: number; nombreMateria: string; grupoSemestre: string; totalAlumnos: number }
export interface PerfilResponse {
  idUsuario: number; nombreCompleto: string; correoAcademico: string; departamento: string | null; rol: string;
  cuentaVerificada: boolean; periodoActivo: string; materiasAsignadas: number; alumnosAtendidos: number; alertasAbiertas: number;
  cargaAcademica: MateriaCargaResponse[];
}
export interface UpdatePerfilRequest { nombreCompleto: string; correoAcademico: string; departamento?: string }

// panel
export interface DistribucionUnidadResponse { numeroUnidad: number; nombreTema: string; aprobados: number; regulares: number; reprobados: number }
export interface UnidadReprobacionResponse { numeroUnidad: number; nombreTema: string; alumnosReprobados: number; porcentajeReprobacion: number }
export interface AccionPrioritariaResponse { idAccion: number; titulo: string; descripcion: string; severidad: string; resuelta: boolean }
export interface PanelRendimientoResponse {
  idMateriaGrupo: number; nombreMateria: string; grupoSemestre: string; nombrePeriodo: string;
  totalAlumnos: number; promedioGeneral: number; alumnosEnRiesgo: number; regularesDestacados: number;
  porcentajeEnRegla: number; porcentajeEnRiesgo: number; porcentajeReprobados: number;
  distribucionPorUnidad: DistribucionUnidadResponse[]; unidadesMayorReprobacion: UnidadReprobacionResponse[];
  accionesPrioritarias: AccionPrioritariaResponse[];
}

// alumnos
/** Calificación por unidad: `null` = sin capturar (el backend devuelve unidad1..unidad6). */
export type CalificacionUnidad = number | null;
export interface AlumnoResumenResponse {
  idInscripcion: number; idAlumno: number; matricula: string; nombreCompleto: string; grupoSemestre: string;
  asistenciaPorcentaje: number; promedioParcial: number;
  unidad1: CalificacionUnidad; unidad2: CalificacionUnidad; unidad3: CalificacionUnidad;
  unidad4: CalificacionUnidad; unidad5: CalificacionUnidad; unidad6: CalificacionUnidad;
  unidadesReprobadas: number; nivelRiesgo: NivelRiesgo;
}
export interface TrayectoriaSemestreResponse { numeroSemestre: number; promedioSemestre: number }
export interface AlumnoFichaResponse {
  idInscripcion: number; idAlumno: number; matricula: string; nombreCompleto: string; carrera: string | null;
  grupoSemestre: string; periodoNombre: string; nivelRiesgo: NivelRiesgo; promedioGeneral: number;
  unidad1: CalificacionUnidad; unidad2: CalificacionUnidad; unidad3: CalificacionUnidad;
  unidad4: CalificacionUnidad; unidad5: CalificacionUnidad; unidad6: CalificacionUnidad;
  asistenciaPorcentaje: number; totalAsistencias: number; totalAusencias: number;
  recomendacionIntervencion: string; trayectoria: TrayectoriaSemestreResponse[];
}
/** Las unidades y la asistencia son opcionales en el backend (BigDecimal sin @NotNull). */
export interface AddAlumnoManualRequest {
  matricula: string; nombreCompleto: string; idMateriaGrupo: number;
  unidad1?: CalificacionUnidad; unidad2?: CalificacionUnidad; unidad3?: CalificacionUnidad;
  unidad4?: CalificacionUnidad; unidad5?: CalificacionUnidad; unidad6?: CalificacionUnidad;
  asistenciaPorcentaje?: number | null;
}
export interface UpdateCalificacionesRequest {
  unidad1?: CalificacionUnidad; unidad2?: CalificacionUnidad; unidad3?: CalificacionUnidad;
  unidad4?: CalificacionUnidad; unidad5?: CalificacionUnidad; unidad6?: CalificacionUnidad;
  asistenciaPorcentaje?: number | null;
}
export interface RegistrarSeguimientoRequest { idUsuarioDocente: number; tipoSeguimiento: string; notas: string }
/** Valores aceptados por `?riesgo=` en GET /api/alumnos/grupo/{id}. */
export type FiltroAlumnos = "Todos" | "En riesgo" | "Aprobados" | NivelRiesgo;

// riesgos
export interface FactorRiesgoResponse { factor: string; alumnosAfectados: number }
export interface EvolucionAlertaSemanaResponse { semana: number; etiquetaSemana: string; riesgoAlto: number; riesgoMedio: number }
export interface AlumnoAtencionResponse {
  idInscripcion: number; idAlumno: number; matricula: string; nombreCompleto: string; grupoSemestre: string;
  nivelRiesgo: NivelRiesgo; promedio: number; asistenciaPorcentaje: number; unidadesReprobadas: number;
}
export interface IndicadoresRiesgoResponse {
  idMateriaGrupo: number; riesgoAltoCount: number; riesgoMedioCount: number; asistenciaCriticaCount: number;
  unidadesReprobadasTotal: number; factoresRiesgo: FactorRiesgoResponse[];
  evolucionSemanal: EvolucionAlertaSemanaResponse[]; alumnosAtencion: AlumnoAtencionResponse[];
}
export interface SendAlertaRequest {
  idInscripcion: number; idUsuarioEmisor?: number; semanaEvaluacion?: number;
  nivelRiesgo: NivelRiesgo; factorPrincipal: string; recomendacion?: string;
}
export interface RegistrarReporteRequest { idUsuario: number; idMateriaGrupo?: number; idAlumno?: number; tipoReporte: string }

// importación
/** Solo matrícula y nombre son obligatorios; el resto puede ir vacío (null). */
export interface FilaImportacionRequest {
  matricula: string; nombreCompleto: string;
  unidad1?: CalificacionUnidad; unidad2?: CalificacionUnidad; unidad3?: CalificacionUnidad;
  unidad4?: CalificacionUnidad; unidad5?: CalificacionUnidad; unidad6?: CalificacionUnidad;
  asistenciaPorcentaje?: number | null;
}
export interface PreviewImportacionResponse {
  nombreArchivo: string; formatoArchivo: "XLSX" | "CSV"; columnasDetectadas: string[];
  totalFilasValidas: number; advertencias: string[]; filas: FilaImportacionRequest[];
}
/** Con `idMateriaGrupo` se importa a ese grupo; sin él, `nombreMateria` + `grupoSemestre` buscan o CREAN el grupo. */
export interface ConfirmarImportacionRequest {
  idUsuario: number; idMateriaGrupo?: number; nombreMateria?: string; grupoSemestre?: string; carrera?: string;
  numeroUnidades?: number; nombreArchivo: string; formatoArchivo: "XLSX" | "CSV"; filas: FilaImportacionRequest[];
}

// grupos
export interface CrearGrupoRequest { idUsuario: number; nombreMateria: string; grupoSemestre: string; carrera?: string; numeroUnidades?: number }
export interface GrupoResponse { idMateriaGrupo: number; nombreMateria: string; grupoSemestre: string; creado: boolean }
export interface ImportacionResponse {
  idImportacion: number; idUsuario: number; idMateriaGrupo: number; nombreArchivo: string; formatoArchivo: string;
  estadoImportacion: string; registrosProcesados: number; fechaImportacion: string;
}

/* ───────────────────────── Endpoints tipados ─────────────────────────────── */

export const api = {
  auth: {
    login: (body: LoginRequest) => apiRequest<AuthResponse>("/api/auth/login", { method: "POST", json: body }),
    register: (body: RegisterRequest) => apiRequest<AuthResponse>("/api/auth/register", { method: "POST", json: body }),
  },

  perfil: {
    get: (idUsuario: number, signal?: AbortSignal) => apiRequest<PerfilResponse>(`/api/perfil/${idUsuario}`, { signal }),
    update: (idUsuario: number, body: UpdatePerfilRequest) =>
      apiRequest<PerfilResponse>(`/api/perfil/${idUsuario}`, { method: "PUT", json: body }),
  },

  panel: {
    getByGrupo: (idMateriaGrupo: number, signal?: AbortSignal) =>
      apiRequest<PanelRendimientoResponse>(`/api/panel/grupo/${idMateriaGrupo}`, { signal }),
  },

  grupos: {
    crear: (body: CrearGrupoRequest) => apiRequest<GrupoResponse>("/api/grupos", { method: "POST", json: body }),
  },

  alumnos: {
    listByGrupo: (idMateriaGrupo: number, filtros: { riesgo?: FiltroAlumnos; q?: string } = {}, signal?: AbortSignal) =>
      apiRequest<AlumnoResumenResponse[]>(`/api/alumnos/grupo/${idMateriaGrupo}`, { query: { riesgo: filtros.riesgo, q: filtros.q }, signal }),
    addManual: (body: AddAlumnoManualRequest) =>
      apiRequest<AlumnoResumenResponse>("/api/alumnos/manual", { method: "POST", json: body }),
    updateCalificaciones: (idInscripcion: number, body: UpdateCalificacionesRequest) =>
      apiRequest<AlumnoResumenResponse>(`/api/alumnos/${idInscripcion}/calificaciones`, { method: "PUT", json: body }),
    getFicha: (idInscripcion: number, signal?: AbortSignal) =>
      apiRequest<AlumnoFichaResponse>(`/api/alumnos/${idInscripcion}/ficha`, { signal }),
    registrarSeguimiento: (idInscripcion: number, body: RegistrarSeguimientoRequest) =>
      apiRequest<void>(`/api/alumnos/${idInscripcion}/seguimientos`, { method: "POST", json: body }),
  },

  riesgos: {
    getIndicadores: (idMateriaGrupo: number, nivel?: "Todos" | "Alto" | "Medio", signal?: AbortSignal) =>
      apiRequest<IndicadoresRiesgoResponse>(`/api/riesgos/grupo/${idMateriaGrupo}`, { query: { nivel }, signal }),
    enviarAlerta: (body: SendAlertaRequest) => apiRequest<void>("/api/riesgos/alertas", { method: "POST", json: body }),
    registrarReporte: (body: RegistrarReporteRequest) => apiRequest<void>("/api/riesgos/reportes", { method: "POST", json: body }),
  },

  importacion: {
    /** El backend solo interpreta CSV con 6 columnas fijas; para .xlsx devuelve una advertencia y 0 filas. */
    preview: (archivo: File) => {
      const form = new FormData();
      form.append("archivo", archivo); // nombre del @RequestParam
      return apiRequest<PreviewImportacionResponse>("/api/importacion/preview", { method: "POST", formData: form, timeoutMs: 60_000 });
    },
    confirmar: (body: ConfirmarImportacionRequest) =>
      apiRequest<ImportacionResponse>("/api/importacion/confirmar", { method: "POST", json: body, timeoutMs: 60_000 }),
    listByGrupo: (idMateriaGrupo: number, signal?: AbortSignal) =>
      apiRequest<ImportacionResponse[]>(`/api/importacion/grupo/${idMateriaGrupo}`, { signal }),
  },
} as const;
