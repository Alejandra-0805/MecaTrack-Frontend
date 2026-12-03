import type { FilaImportacionRequest } from "@/lib/api";
import type { ImportedStudent } from "@/interfaces/student.interface";

/**
 * /api/importacion/confirmar solo exige matrícula y nombre por alumno; las unidades y la asistencia pueden ir vacías
 * y el promedio se calcula con lo capturado. Pero un dato vacío no es neutro para el servidor:
 *  - sin asistencia guarda 0 % (y con menos de 75 % marca riesgo Alto);
 *  - sin ninguna calificación guarda promedio 0 (riesgo Alto).
 * Por eso se importa todo, pero se cuenta cuántos alumnos quedan en cada caso para avisarlo antes de confirmar.
 */
export interface ImportPlan {
  filas: FilaImportacionRequest[];
  /** Alumnos sin matrícula o sin nombre: el servidor los rechazaría (@NotBlank), así que no se envían. */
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
