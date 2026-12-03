"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, CircleAlert, Download, Gauge, ShieldCheck, Users } from "lucide-react";
import { useAppData } from "@/components/providers/AppDataProvider";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import FilterPills from "@/components/ui/FilterPills";
import RiskBadge from "@/components/ui/RiskBadge";
import StatCard from "@/components/ui/StatCard";
import Toast, { useToast } from "@/components/ui/Toast";
import HorizontalBarChart from "@/components/charts/HorizontalBarChart";
import AlertsTrendChart from "@/components/charts/AlertsTrendChart";
import type { Student, RiskLevel } from "@/interfaces/student.interface";
import { buildRiskRows, buildRiskSummary, mainRiskFactor } from "@/utils/analytics";
import { CRITICAL_ATTENDANCE, PASSING_GRADE, formatAverage } from "@/utils/academic";
import { downloadCsv } from "@/utils/export";

type Level = "todos" | "alto" | "medio";
const FILTERS: { value: Level; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "alto", label: "Alto" },
  { value: "medio", label: "Medio" },
];

export default function IndicadoresPage() {
  const { loading: initialLoading, courseLoading, activeCourse, sendAlert, registerReport } = useAppData();
  const loading = initialLoading || courseLoading;
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [level, setLevel] = useState<Level>("todos");
  const { toast, show, hide } = useToast();

  const summary = useMemo(
    () => activeCourse?.riesgoPrecalculado ?? buildRiskSummary(activeCourse?.students ?? []),
    [activeCourse],
  );
  const list = useMemo(() => summary.requierenAtencion.filter((r) => level === "todos" || r.riesgo === level), [summary, level]);

  const exportReport = () => {
    if (!activeCourse) return;
    const rows = buildRiskRows(activeCourse.students);
    downloadCsv(`indicadores-riesgo-${activeCourse.grupo.replace(/\s+/g, "")}.csv`, [
      ["Matrícula", "Nombre", "Riesgo", "Promedio", "Asistencia (%)", "Unidades reprobadas"],
      ...rows.map((r) => [r.student.matricula, r.student.nombre, r.riesgo, r.promedio === null ? null : Math.round(r.promedio), r.student.asistencia, r.reprobadas]),
    ]);
    show("Reporte exportado como CSV.");
    // Deja constancia en el servidor; si falla, el archivo ya se descargó.
    registerReport(null, "Indicadores de riesgo (CSV)").catch(() => undefined);
  };

  const alertStudent = async (student: Student, nivel: RiskLevel) => {
    setSendingId(student.idInscripcion);
    try {
      await sendAlert(student, { nivel, factor: mainRiskFactor(student) });
      show(`Alerta enviada para ${student.nombre}.`);
    } catch (err) {
      show(err instanceof Error ? err.message : "No se pudo enviar la alerta.", "error");
    } finally {
      setSendingId(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Alerta temprana"
        title="Indicadores de riesgo"
        description="Señales académicas que requieren seguimiento o intervención docente."
        actions={<Button variant="secondary" onClick={exportReport} disabled={!activeCourse}><Download size={15} /> Exportar reporte</Button>}
      />

      {loading ? (
        <p role="status" className="py-24 text-center text-sm text-slate-500">Cargando indicadores…</p>
      ) : !activeCourse ? (
        <Card><EmptyState icon={<ShieldCheck size={22} />} title="Aún no hay datos" description="Importa un grupo para ver sus indicadores de riesgo." /></Card>
      ) : (
        <>
          <section aria-label="Resumen de riesgo" className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<CircleAlert size={19} />} iconClassName="bg-red-50 text-bad" label="Riesgo alto" value={summary.alto} caption="Intervención inmediata" captionTone="bad" />
            <StatCard icon={<Gauge size={19} />} iconClassName="bg-amber-50 text-amber-600" label="Riesgo medio" value={summary.medio} caption="Seguimiento preventivo" captionTone="warn" />
            <StatCard icon={<Users size={19} />} iconClassName="bg-red-50 text-bad" label="Asistencia crítica" value={summary.asistenciaCritica} caption={`Por debajo del ${CRITICAL_ATTENDANCE}%`} captionTone="bad" />
            <StatCard icon={<BookOpen size={19} />} iconClassName="bg-slate-100 text-slate-600" label="Unidades reprobadas" value={summary.unidadesReprobadas} caption="Acumuladas en el grupo" />
          </section>

          <div className="mb-5 grid gap-5 lg:grid-cols-2">
            <Card title="Principales factores de riesgo" subtitle="Número de alumnos afectados por cada indicador">
              <HorizontalBarChart data={summary.factores.map((f) => ({ etiqueta: f.etiqueta, valor: f.valor }))} ariaLabel="Principales factores de riesgo" rowHeight={52} />
            </Card>
            <Card title="Evolución de alertas" subtitle="Últimas cuatro semanas">
              {activeCourse.historialAlertas?.length ? (
                <AlertsTrendChart data={activeCourse.historialAlertas} />
              ) : (
                <EmptyState title="Sin historial semanal" description="Un archivo importado no trae alertas de semanas anteriores; se irán acumulando con el uso." />
              )}
            </Card>
          </div>

          <Card className="!p-0">
            <header className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="text-[15px] font-extrabold tracking-tight text-ink">Alumnos que requieren atención</h3>
                <p className="mt-0.5 text-xs text-slate-500">Priorizados según calificación, asistencia y unidades reprobadas</p>
              </div>
              <FilterPills ariaLabel="Filtrar por nivel de riesgo" options={FILTERS} value={level} onChange={setLevel} />
            </header>

            {list.length === 0 ? (
              <div className="border-t border-line"><EmptyState icon={<ShieldCheck size={22} />} title="Sin alumnos en este nivel" description="No hay alumnos que requieran atención con el filtro actual." /></div>
            ) : (
              <ul className="divide-y divide-line/70 border-t border-line">
                {list.map(({ student, riesgo, promedio, reprobadas }) => (
                  <li key={student.idInscripcion} className="flex flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <Avatar name={student.nombre} size="sm" className="!bg-slate-100 !text-slate-600" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13px] font-extrabold text-ink">{student.nombre}</p>
                          <RiskBadge level={riesgo} />
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">{student.matricula} · {activeCourse.grupo}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-6 lg:justify-end">
                      <dl className="flex items-center gap-6 text-center">
                        <div><dd className={`text-[15px] font-extrabold ${promedio !== null && promedio < PASSING_GRADE ? "text-brand" : "text-ink"}`}>{formatAverage(promedio)}</dd><dt className="text-[10px] text-slate-500">Promedio</dt></div>
                        <div><dd className="text-[15px] font-extrabold text-ink">{student.asistencia === null ? "—" : `${student.asistencia}%`}</dd><dt className="text-[10px] text-slate-500">Asistencia</dt></div>
                        <div><dd className="text-[15px] font-extrabold text-ink">{reprobadas}</dd><dt className="text-[10px] text-slate-500">Reprobadas</dt></div>
                      </dl>
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" loading={sendingId === student.idInscripcion} onClick={() => alertStudent(student, riesgo)}>Enviar alerta</Button>
                        <Link href={`/alumnos/${student.idInscripcion}`} className="inline-flex h-9 items-center rounded-lg bg-brand px-3.5 text-xs font-bold text-white shadow-brand hover:bg-brand-dark">Ver ficha</Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
      <Toast toast={toast} onClose={hide} />
    </>
  );
}
