import type { FilaImportacionRequest } from "@/lib/api";
import type { ImportedStudent } from "@/interfaces/student.interface";

export interface ImportPlan {
  filas: FilaImportacionRequest[];
  omitidos: ImportedStudent[];
  sinAsistencia: number;
  sinCalificaciones: number;
}

export function buildImportPlan(alumnos: ImportedStudent[]): ImportPlan {
  const filas: FilaImportacionRequest[] = [];
  const omitidos: ImportedStudent[] = [];
  let sinAsistencia = 0;
  let sinCalificaciones = 0;

  for (const a of alumnos) {
    if (!a.matricula.trim() || !a.nombre.trim()) {
      omitidos.push(a);
      continue;
    }
    const [u1, u2, u3] = a.unidades;
    if (a.asistencia === null) sinAsistencia++;
    if (u1 === null && u2 === null && u3 === null) sinCalificaciones++;
    filas.push({
      matricula: a.matricula.trim(),
      nombreCompleto: a.nombre.trim(),
      unidad1: u1,
      unidad2: u2,
      unidad3: u3,
      asistenciaPorcentaje: a.asistencia,
    });
  }
  return { filas, omitidos, sinAsistencia, sinCalificaciones };
}
