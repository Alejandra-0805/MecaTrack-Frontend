import type { ImportedStudent } from "./student.interface";

export interface ImportIssue {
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
  encabezado: string;
  campo: string;
  usado: boolean;
}

export interface ParsedGradesSheet {
  meta: SheetMeta;
  columnas: DetectedColumn[];
  columnasIgnoradas: string[];
  alumnos: ImportedStudent[];
  problemas: ImportIssue[];
  filaEncabezado: number;
}

export type RawCell = string | number | boolean | Date | null | undefined;
export type RawMatrix = RawCell[][];
