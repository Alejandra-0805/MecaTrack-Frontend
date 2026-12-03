import { api, PerfilResponse } from "@/lib/api";
import type { Teacher } from "@/interfaces/teacher.interface";
import { mapTeacher } from "../mappers";

/** El perfil se pide al iniciar tanto para el docente como para la lista de grupos: se comparte la petición. */
const inflight = new Map<number, { at: number; promise: Promise<PerfilResponse> }>();

export function fetchPerfil(idUsuario: number): Promise<PerfilResponse> {
  const hit = inflight.get(idUsuario);
  if (hit && Date.now() - hit.at < 2000) return hit.promise;
  const promise = api.perfil.get(idUsuario);
  inflight.set(idUsuario, { at: Date.now(), promise });
  promise.catch(() => inflight.delete(idUsuario));
  return promise;
}

export async function getTeacher(idUsuario: number): Promise<Teacher> {
  return mapTeacher(await fetchPerfil(idUsuario));
}

export async function updateTeacher(idUsuario: number, teacher: Teacher): Promise<Teacher> {
  inflight.delete(idUsuario);
  const updated = await api.perfil.update(idUsuario, {
    nombreCompleto: teacher.nombre,
    correoAcademico: teacher.correo,
    departamento: teacher.departamento,
  });
  return mapTeacher(updated);
}
