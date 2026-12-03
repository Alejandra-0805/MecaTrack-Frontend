export interface TeachingLoad {
  materia: string;
  grupo: string;
  alumnos: number;
}

export interface Teacher {
  /** Id del usuario en el backend (0 en modo demo). */
  idUsuario: number;
  nombre: string;
  correo: string;
  /** Departamento o coordinación. */
  departamento: string;
  rol: string;
  cuentaVerificada: boolean;
  periodoActivo: string;
  carrera: string;
  carga: TeachingLoad[];
  alertasAbiertas: number;
}
