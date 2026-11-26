export interface TeachingLoad {
  materia: string;
  grupo: string;
  alumnos: number;
}

export interface Teacher {
  nombre: string;
  correo: string;
  
  departamento: string;
  rol: "Docente";
  carrera: string;
  carga: TeachingLoad[];
  alertasAbiertas: number;
}
