import type { Teacher } from "@/interfaces/teacher.interface";

/* DATOS DE PRUEBA — se reemplazarán por la API. */
export const DEMO_TEACHER: Teacher = {
  idUsuario: 0,
  nombre: "Dr. Roberto Gómez",
  correo: "roberto.gomez@instituto.edu.mx",
  departamento: "Coordinación de Ingeniería en Mecatrónica",
  rol: "Docente",
  cuentaVerificada: true,
  periodoActivo: "Enero – Mayo 2026",
  carrera: "Ingeniería en Mecatrónica",
  alertasAbiertas: 5,
  carga: [
    { materia: "Sistemas Embebidos", grupo: "7° A", alumnos: 32 },
    { materia: "Robótica Industrial", grupo: "7° B", alumnos: 28 },
    { materia: "Cálculo Multivariable", grupo: "4° B", alumnos: 36 },
  ],
};
