import Link from "next/link";
import { Pencil } from "lucide-react";
import RiskBadge from "@/components/ui/RiskBadge";
import type { RiskRow } from "@/interfaces/analytics.interface";
import type { Student } from "@/interfaces/student.interface";
import { PASSING_GRADE, formatAverage } from "@/utils/academic";

interface StudentsTableProps {
  rows: RiskRow[];
  grupo: string;
  onEdit: (student: Student) => void;
}

function Average({ value }: { value: number | null }) {
  const low = value !== null && value < PASSING_GRADE;
  return (
    <span className="whitespace-nowrap">
      <span className={`text-[15px] font-extrabold ${low ? "text-brand" : "text-ink"}`}>{formatAverage(value)}</span>
      <span className="ml-1 text-[11px] text-slate-400">/ 100</span>
    </span>
  );
}

const sub = (s: Student, grupo: string) => `${grupo} · ${s.asistencia === null ? "Sin asistencia" : `Asistencia ${s.asistencia}%`}`;

export default function StudentsTable({ rows, grupo, onEdit }: StudentsTableProps) {
  return (
    <>
      {/* Escritorio / tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-y border-line bg-surface text-[10px] font-bold uppercase tracking-label text-slate-500">
              <th className="px-6 py-3.5">Matrícula</th>
              <th className="px-3 py-3.5">Nombre del alumno</th>
              <th className="px-3 py-3.5">Promedio parcial</th>
              <th className="px-3 py-3.5">U. reprobadas</th>
              <th className="px-3 py-3.5">Riesgo</th>
              <th className="px-6 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {rows.map(({ student, promedio, reprobadas, riesgo }) => (
              <tr key={student.idInscripcion} className="hover:bg-slate-50/60">
                <td className="px-6 py-4 text-[13px] font-bold text-slate-500">{student.matricula}</td>
                <td className="px-3 py-4">
                  <p className="text-[13px] font-extrabold text-ink">{student.nombre}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{sub(student, grupo)}</p>
                </td>
                <td className="px-3 py-4"><Average value={promedio} /></td>
                <td className="px-3 py-4 text-[13px] font-extrabold text-ink">{reprobadas}</td>
                <td className="px-3 py-4"><RiskBadge level={riesgo} /></td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(student)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil size={12} /> Editar
                    </button>
                    <Link
                      href={`/alumnos/${student.idInscripcion}`}
                      className="inline-flex h-8 items-center whitespace-nowrap rounded-lg bg-brand-tint px-3 text-[11px] font-bold text-brand hover:bg-brand-soft"
                    >
                      Ver ficha
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Móvil: tarjetas */}
      <ul className="divide-y divide-line/70 border-t border-line md:hidden">
        {rows.map(({ student, promedio, reprobadas, riesgo }) => (
          <li key={student.idInscripcion} className="space-y-3 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-ink">{student.nombre}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{student.matricula} · {sub(student, grupo)}</p>
              </div>
              <RiskBadge level={riesgo} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-5 text-[11px] text-slate-500">
                <span>Promedio <Average value={promedio} /></span>
                <span>U. reprob. <b className="text-[13px] text-ink">{reprobadas}</b></span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(student)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-bold text-slate-700"
                >
                  <Pencil size={12} /> Editar
                </button>
                <Link href={`/alumnos/${student.idInscripcion}`} className="inline-flex h-9 items-center whitespace-nowrap rounded-lg bg-brand-tint px-3 text-[11px] font-bold text-brand">
                  Ver ficha
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
