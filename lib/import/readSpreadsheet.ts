import type { RawMatrix } from "@/interfaces/import.interface";
import { ImportError } from "./parseGradesSheet";

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const ACCEPTED_EXTENSIONS = [".xlsx", ".csv"] as const;

/** Lee un archivo del usuario y lo convierte en una matriz de celdas. Solo corre en el navegador. */
export async function readFileToMatrix(file: File): Promise<RawMatrix> {
  const name = file.name.toLowerCase();

  if (file.size > MAX_FILE_SIZE) {
    throw new ImportError("El archivo pesa más de 5 MB. Sube solo la hoja del acta.");
  }

  if (name.endsWith(".csv")) {
    const [{ default: Papa }, text] = await Promise.all([import("papaparse"), file.text()]);
    const parsed = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), { skipEmptyLines: false });
    return parsed.data;
  }

  if (name.endsWith(".xlsx")) {
    try {
      const { readSheet } = await import("read-excel-file/browser");
      return (await readSheet(file)) as RawMatrix;
    } catch {
      throw new ImportError("No pude leer el archivo .xlsx. Verifica que no esté dañado ni protegido con contraseña.");
    }
  }

  throw new ImportError("Formato no compatible. Usa un archivo .xlsx o .csv.");
}
