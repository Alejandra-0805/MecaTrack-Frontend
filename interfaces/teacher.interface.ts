export interface TeachingLoad {
  materia: string;
  grupo: string;
  alumnos: number;
}

export interface Teacher {
  idUsuario: number;
  nombre: string;
  correo: string;
  departamento: string;
  rol: string;
  cuentaVerificada: boolean;
  periodoActivo: string;
  carrera: string;
  carga: TeachingLoad[];
  alertasAbiertas: number;
}
