import type { Course } from "@/interfaces/course.interface";
import type { Student } from "@/interfaces/student.interface";

/* DATOS DE PRUEBA — tomados de las pantallas del PDF. Se reemplazarán por la API. */

export const DEMO_STUDENTS: Student[] = [
  { idInscripcion: 1, matricula: "261001", nombre: "Valeria Mendoza Ruiz", asistencia: 97, unidades: [94, 94, 94] },
  { idInscripcion: 2, matricula: "261014", nombre: "Emiliano Torres Vega", asistencia: 92, unidades: [86, 86, 86] },
  {
    idInscripcion: 3,
    matricula: "261022",
    nombre: "Ana Sofía Hernández Cruz",
    asistencia: 88,
    unidades: [88, 56, 90],
    historialSemestres: [76, 81, 78, 84, 80, 73, 64],
    asistenciaDetalle: { presentes: 28, ausencias: 4 },
  },
  { idInscripcion: 4, matricula: "261035", nombre: "Santiago López García", asistencia: 74, unidades: [60, 58, 74] },
  {
    idInscripcion: 5,
    matricula: "261041",
    nombre: "Diego Arturo Jiménez León",
    asistencia: 68,
    unidades: [55, 60, 59],
    historialSemestres: [78, 74, 70, 66, 62, 60, 58],
  },
  { idInscripcion: 6, matricula: "261052", nombre: "Regina Castillo Mora", asistencia: 95, unidades: [89, 89, 89] },
];

export const DEMO_COURSE: Course = {
  id: "demo-se-7a",
  programa: "Ingeniería en Mecatrónica",
  materia: "Sistemas Embebidos",
  grupo: "7° A",
  periodo: "Enero – Mayo 2026",
  unitNames: ["Arquitecturas", "Comunicación serial", "RTOS"],
  students: DEMO_STUDENTS,
  origen: "demo",
  // Resumen del grupo completo (32 alumnos) tal como lo muestra el PDF.
  resumenPrecalculado: {
    total: 32,
    promedio: 82.4,
    tendencia: "+3.2% vs. periodo anterior",
    enRiesgo: 5,
    favorables: 24,
    estatus: { enRegla: 75, enRiesgo: 16, reprobados: 9 },
    porUnidad: [
      { unidad: "Unidad 1", aprobados: 25, regulares: 5, reprobados: 2 },
      { unidad: "Unidad 2", aprobados: 20, regulares: 7, reprobados: 5 },
      { unidad: "Unidad 3", aprobados: 23, regulares: 6, reprobados: 3 },
    ],
    reprobacionPorUnidad: [
      { etiqueta: "Unidad 2 · Comunicación serial", porcentaje: 28 },
      { etiqueta: "Unidad 3 · RTOS", porcentaje: 19 },
      { etiqueta: "Unidad 1 · Arquitecturas", porcentaje: 12 },
    ],
    acciones: [
      { id: "asistencia", severity: "bad", title: "2 alumnos con ausencias críticas", detail: "Asistencia menor al 70%" },
      { id: "unidad", severity: "warn", title: "3 alumnos reprobaron Unidad 2", detail: "Programar sesión de reforzamiento" },
      { id: "expedientes", severity: "ok", title: "24 expedientes actualizados", detail: "Sin acciones requeridas" },
    ],
    pendientes: 5,
  },
  historialAlertas: [
    { semana: "Sem 1", alto: 2, medio: 3 },
    { semana: "Sem 2", alto: 2, medio: 4 },
    { semana: "Sem 3", alto: 3, medio: 3 },
    { semana: "Sem 4", alto: 2, medio: 1 },
  ],
};
