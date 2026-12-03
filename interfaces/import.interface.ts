import type { ImportedStudent } from "./student.interface";

export interface ImportIssue {
  /** Número de fila en el archivo (1 = primera fila). `null` si aplica a todo el archivo. */
  fila: number | null;
  mensaje: string;
  severidad: "error" | "advertencia";
}

export interface SheetMeta {
  programa?: string;
  asignatura?: string;
  periodo?: string;
  tipoExamen?: string;
  grupo?: string;
  generacion?: string;
}

export interface DetectedColumn {
  /** Encabezado tal como aparece en el archivo. */
  encabezado: string;
  /** Campo de MecaTrack al que se asignó. */
  campo: string;
  /** Si MecaTrack usa el dato en sus cálculos. */
  usado: boolean;
}

export interface ParsedGradesSheet {
  meta: SheetMeta;
  columnas: DetectedColumn[];
  /** Encabezados no reconocidos (p. ej. columnas auxiliares con fórmulas) que se ignoran. */
  columnasIgnoradas: string[];
  alumnos: ImportedStudent[];
  problemas: ImportIssue[];
  filaEncabezado: number;
}

export type RawCell = string | number | boolean | Date | null | undefined;
export type RawMatrix = RawCell[][];
