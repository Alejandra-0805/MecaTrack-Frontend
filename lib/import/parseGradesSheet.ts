import type {
  DetectedColumn,
  ImportIssue,
  ParsedGradesSheet,
  RawCell,
  RawMatrix,
  SheetMeta,
} from "@/interfaces/import.interface";
import type { Grade, ImportedStudent, UnitGrades } from "@/interfaces/student.interface";
import { MAX_GRADE, MIN_GRADE } from "@/utils/academic";
import { normalizeText } from "@/utils/formatters";

/**
 * Convierte la matriz cruda de un acta de calificaciones (.xlsx / .csv) en alumnos.
 * Es una función pura: no toca archivos ni el DOM, así que se puede probar aparte.
 *
 * Formato esperado (según el acta de ejemplo "Mecatrónica-Inglés VI 7B"):
 *  - Bloque de datos del grupo arriba (PROGRAMA ACADÉMICO:, ASIGNATURA:, PERIODO:, GRUPO:, …).
 *  - Una fila de encabezados con MATRICULA y NOMBRE DEL ALUMNO.
 *  - Columnas C 1, C 2, C 3 (unidades), REC 1-3, CALIFICACIÓN, EXTRA y, opcionalmente, ASISTENCIA.
 *  - Columnas auxiliares a la derecha (fórmulas, conceptos) y filas de firmas: se ignoran.
 */

export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

type Field =
  | "lista"
  | "matricula"
  | "nombre"
  | "c1" | "c2" | "c3"
  | "rec1" | "rec2" | "rec3"
  | "final"
  | "extra"
  | "asistencia";

const FIELD_LABELS: Record<Field, { label: string; used: boolean }> = {
  lista: { label: "No. de lista", used: false },
  matricula: { label: "Matrícula", used: true },
  nombre: { label: "Nombre del alumno", used: true },
  c1: { label: "Unidad 1", used: true },
  c2: { label: "Unidad 2", used: true },
  c3: { label: "Unidad 3", used: true },
  rec1: { label: "Recuperación 1", used: false },
  rec2: { label: "Recuperación 2", used: false },
  rec3: { label: "Recuperación 3", used: false },
  final: { label: "Calificación final", used: false },
  extra: { label: "Extra", used: false },
  asistencia: { label: "Asistencia (%)", used: true },
};

const META_LABELS: Record<string, keyof SheetMeta> = {
  "PROGRAMA ACADEMICO": "programa",
  ASIGNATURA: "asignatura",
  PERIODO: "periodo",
  "TIPO DE EXAMEN": "tipoExamen",
  GRUPO: "grupo",
  GENERACION: "generacion",
};

function detectField(header: string): Field | null {
  const h = normalizeText(header);
  if (!h) return null;
  if (/^(NO\.?|NUM\.?|NUMERO) ?(DE )?LISTA$/.test(h)) return "lista";
  if (h.startsWith("MATRICULA")) return "matricula";
  if (h.includes("NOMBRE")) return "nombre";
  let m = h.match(/^(?:C|U|UNIDAD) ?([123])$/);
  if (m) return `c${m[1]}` as Field;
  m = h.match(/^REC(?:UPERACION)? ?([123])$/);
  if (m) return `rec${m[1]}` as Field;
  if (h === "CALIFICACION" || h === "CALIFICACION FINAL") return "final";
  if (h === "EXTRA") return "extra";
  if (h.includes("ASISTENCIA")) return "asistencia";
  return null;
}

const isBlank = (cell: RawCell) => cell === null || cell === undefined || String(cell).trim() === "";

function cellText(cell: RawCell): string {
  if (isBlank(cell)) return "";
  if (cell instanceof Date) return cell.toISOString().slice(0, 10);
  return String(cell).replace(/\u00a0/g, " ").trim();
}

function toNumber(cell: RawCell): number | null {
  if (typeof cell === "number") return Number.isFinite(cell) ? cell : null;
  if (typeof cell !== "string") return null;
  const n = Number(cell.trim().replace(",", "."));
  return cell.trim() === "" || !Number.isFinite(n) ? null : n;
}

function findHeaderRow(matrix: RawMatrix): number {
  const limit = Math.min(matrix.length, 80);
  for (let r = 0; r < limit; r++) {
    const labels = (matrix[r] ?? []).map(normalizeText);
    if (labels.some((l) => l.startsWith("MATRICULA")) && labels.some((l) => l.includes("NOMBRE"))) return r;
  }
  throw new ImportError(
    "No encontré la fila de encabezados. El archivo debe tener las columnas «MATRICULA» y «NOMBRE DEL ALUMNO».",
  );
}

function readMeta(matrix: RawMatrix, headerRow: number): SheetMeta {
  const meta: SheetMeta = {};
  for (let r = 0; r < headerRow; r++) {
    const row = matrix[r] ?? [];
    row.forEach((cell, c) => {
      const text = cellText(cell);
      if (!text.endsWith(":")) return;
      const key = META_LABELS[normalizeText(text.slice(0, -1))];
      if (!key) return;
      // El valor es la siguiente celda con contenido; si antes aparece otra etiqueta, no hay valor.
      for (let k = c + 1; k < row.length; k++) {
        const next = cellText(row[k]);
        if (!next) continue;
        if (!next.endsWith(":")) meta[key] = next;
        break;
      }
    });
  }
  return meta;
}

export function parseGradesMatrix(matrix: RawMatrix): ParsedGradesSheet {
  const headerRow = findHeaderRow(matrix);
  const headerCells = matrix[headerRow] ?? [];

  const columns = new Map<Field, number>();
  const detected: DetectedColumn[] = [];
  const ignored: string[] = [];

  headerCells.forEach((cell, index) => {
    const text = cellText(cell);
    if (!text) return;
    const field = detectField(text);
    if (field && !columns.has(field)) {
      columns.set(field, index);
      detected.push({ encabezado: text, campo: FIELD_LABELS[field].label, usado: FIELD_LABELS[field].used });
    } else if (!/^-?\d+([.,]\d+)?$/.test(text)) {
      // Se omiten los valores puramente numéricos (resultados cacheados de fórmulas auxiliares).
      ignored.push(text);
    }
  });

  const problems: ImportIssue[] = [];
  const students: ImportedStudent[] = [];
  const seen = new Set<string>();
  const col = (f: Field) => columns.get(f);

  const readGrade = (row: RawCell[], f: Field, rowNumber: number, who: string): Grade => {
    const idx = col(f);
    if (idx === undefined) return null;
    const cell = row[idx];
    if (isBlank(cell)) return null;
    const n = toNumber(cell);
    if (n === null) {
      problems.push({ fila: rowNumber, severidad: "advertencia", mensaje: `${who}: «${cellText(cell)}» no es una calificación numérica; se dejó vacía.` });
      return null;
    }
    if (n < MIN_GRADE || n > MAX_GRADE) {
      problems.push({ fila: rowNumber, severidad: "advertencia", mensaje: `${who}: ${n} está fuera de la escala ${MIN_GRADE}-${MAX_GRADE}; se dejó vacía.` });
      return null;
    }
    return n;
  };

  for (let r = headerRow + 1; r < matrix.length; r++) {
    const row = matrix[r] ?? [];
    const matriculaCell = col("matricula") !== undefined ? row[col("matricula")!] : null;
    const matricula = typeof matriculaCell === "number" ? String(Math.trunc(matriculaCell)) : cellText(matriculaCell);
    // Filas sin matrícula (lista vacía, firmas, pies de página) no son alumnos.
    if (!/^\d{4,}$/.test(matricula)) continue;

    const rowNumber = r + 1;
    const nombre = col("nombre") !== undefined ? cellText(row[col("nombre")!]) : "";
    if (!nombre) {
      problems.push({ fila: rowNumber, severidad: "advertencia", mensaje: `La matrícula ${matricula} no tiene nombre; se omitió.` });
      continue;
    }
    if (seen.has(matricula)) {
      problems.push({ fila: rowNumber, severidad: "advertencia", mensaje: `La matrícula ${matricula} está repetida; se conservó la primera fila.` });
      continue;
    }
    seen.add(matricula);

    const who = `${nombre}`;
    const unidades: UnitGrades = [
      readGrade(row, "c1", rowNumber, who),
      readGrade(row, "c2", rowNumber, who),
      readGrade(row, "c3", rowNumber, who),
    ];
    const recuperaciones: UnitGrades = [
      readGrade(row, "rec1", rowNumber, who),
      readGrade(row, "rec2", rowNumber, who),
      readGrade(row, "rec3", rowNumber, who),
    ];

    let asistencia: number | null = null;
    if (col("asistencia") !== undefined) {
      const raw = toNumber(row[col("asistencia")!]);
      if (raw !== null) {
        const pct = raw > 0 && raw <= 1 ? raw * 100 : raw; // acepta 0.88 o 88
        if (pct >= 0 && pct <= 100) asistencia = Math.round(pct * 10) / 10;
        else problems.push({ fila: rowNumber, severidad: "advertencia", mensaje: `${who}: asistencia ${raw} fuera de 0-100; se dejó vacía.` });
      }
    }

    students.push({
      matricula,
      nombre,
      asistencia,
      unidades,
      recuperaciones,
      calificacionFinal: readGrade(row, "final", rowNumber, who),
      extra: toNumber(col("extra") !== undefined ? row[col("extra")!] : null),
    });
  }

  if (!columns.has("matricula") || !columns.has("nombre")) {
    throw new ImportError("Faltan las columnas «MATRICULA» y/o «NOMBRE DEL ALUMNO».");
  }
  if (!["c1", "c2", "c3"].some((f) => columns.has(f as Field))) {
    throw new ImportError("No encontré columnas de calificaciones (C 1, C 2, C 3 o Unidad 1, 2, 3).");
  }
  if (students.length === 0) {
    throw new ImportError("El archivo no contiene alumnos con matrícula.");
  }

  const meta = readMeta(matrix, headerRow);
  if (!meta.asignatura) problems.push({ fila: null, severidad: "advertencia", mensaje: "No se indicó la asignatura en el archivo." });
  if (!meta.grupo) problems.push({ fila: null, severidad: "advertencia", mensaje: "No se indicó el grupo en el archivo." });
  if (!col("asistencia")) problems.push({ fila: null, severidad: "advertencia", mensaje: "El archivo no trae asistencia: esos indicadores quedarán vacíos." });

  return {
    meta,
    columnas: detected,
    columnasIgnoradas: ignored,
    alumnos: students,
    problemas: problems,
    filaEncabezado: headerRow + 1,
  };
}
