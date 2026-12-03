"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, CircleAlert, Gauge, Plus, Upload, Users } from "lucide-react";
import { useAppData } from "@/components/providers/AppDataProvider";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Select from "@/components/ui/Select";
import StatCard from "@/components/ui/StatCard";
import EmptyState from "@/components/ui/EmptyState";
import Toast, { useToast } from "@/components/ui/Toast";
import GradesByUnitChart from "@/components/charts/GradesByUnitChart";
import StatusDonut from "@/components/charts/StatusDonut";
import HorizontalBarChart from "@/components/charts/HorizontalBarChart";
import StudentFormModal from "@/components/features/students/StudentFormModal";
import ImportModal from "@/components/features/import/ImportModal";
import { buildDashboardSummary } from "@/utils/analytics";
import { formatAverage } from "@/utils/academic";
import { percent } from "@/utils/formatters";

const DOT = { bad: "bg-bad", warn: "bg-warn", ok: "bg-ok" } as const;

export default function PanelPage() {
  const { loading, courseLoading, loadError, activeCourse, courses, setActiveCourseId } = useAppData();
  const [showImport, setShowImport] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const { toast, show, hide } = useToast();

  const summary = useMemo(() => (activeCourse ? buildDashboardSummary(activeCourse) : null), [activeCourse]);

  const header = (
    <PageHeader
      eyebrow="Resumen del grupo"
      title="Panel de rendimiento académico"
      description="Monitorea avances y detecta señales de riesgo antes del siguiente parcial."
      actions={
        <>
          <Button variant="secondary" onClick={() => setShowImport(true)}><Upload size={15} /> Cargar archivo</Button>
          <Button onClick={() => setShowAdd(true)} disabled={!activeCourse}><Plus size={15} /> Agregar alumno</Button>
        </>
      }
    />
  );

  if (loading || (activeCourse && courseLoading)) {
    return (
      <>
        {header}
        <p role="status" className="py-24 text-center text-sm text-slate-500">Cargando tu panel…</p>
      </>
    );
  }

  if (loadError && !activeCourse) {
    return (
      <>
        {header}
        <Card>
          <EmptyState icon={<CircleAlert size={22} />} title="No pudimos cargar tus datos" description={loadError} />
        </Card>
      </>
    );
  }

  if (!activeCourse || !summary) {
    return (
      <>
        {header}
        <Card>
          <EmptyState
            icon={<Users size={22} />}
            title="Aún no hay grupos"
            description="Importa el acta de calificaciones de tu grupo para ver el panel."
            action={<Button onClick={() => setShowImport(true)}><Upload size={15} /> Cargar archivo</Button>}
          />
        </Card>
        <ImportModal open={showImport} onClose={() => setShowImport(false)} />
      </>
    );
  }

  // Filtros enlazados: materia → grupo → periodo
  const uniq = (xs: string[]) => Array.from(new Set(xs));
  const sameMateria = courses.filter((c) => c.materia === activeCourse.materia);
  const sameGrupo = sameMateria.filter((c) => c.grupo === activeCourse.grupo);
  const pick = (list: typeof courses) => list[0] && setActiveCourseId(list[0].id);
  const opts = (xs: string[]) => uniq(xs).map((v) => ({ value: v, label: v }));

  const { total } = summary;
  const subtitle = `${activeCourse.materia} · ${activeCourse.grupo}`;

  return (
    <>
      {header}

      <Card className="mb-5 !p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Select variant="filter" label="Materia" value={activeCourse.materia}
            options={opts(courses.map((c) => c.materia))}
            onChange={(e) => pick(courses.filter((c) => c.materia === e.target.value))} />
          <Select variant="filter" label="Grupo / semestre" value={activeCourse.grupo}
            options={opts(sameMateria.map((c) => c.grupo))}
            onChange={(e) => pick(sameMateria.filter((c) => c.grupo === e.target.value))} />
          <Select variant="filter" label="Periodo lectivo" value={activeCourse.periodo}
            options={opts(sameGrupo.map((c) => c.periodo))}
            onChange={(e) => pick(sameGrupo.filter((c) => c.periodo === e.target.value))} />
        </div>
      </Card>

      <section aria-label="Indicadores principales" className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users size={19} />} iconClassName="bg-slate-100 text-slate-600" label="Total de alumnos" value={total} caption={subtitle} />
        <StatCard
          icon={<Gauge size={19} />} iconClassName="bg-emerald-50 text-ok" label="Promedio general"
          value={formatAverage(summary.promedio, 1)}
          caption={summary.tendencia ?? "Sin periodo anterior para comparar"}
          captionTone={summary.tendencia ? "ok" : "muted"}
        />
        <StatCard
          icon={<CircleAlert size={19} />} iconClassName="bg-red-50 text-bad" label="Alumnos en riesgo"
          value={summary.enRiesgo} caption={`${percent(summary.enRiesgo, total)}% requiere seguimiento`} captionTone="bad"
        />
        <StatCard
          icon={<ClipboardCheck size={19} />} iconClassName="bg-emerald-50 text-ok" label="Regulares / destacados"
          value={summary.favorables} caption={`${percent(summary.favorables, total)}% con desempeño favorable`} captionTone="ok"
        />
      </section>

      <div className="mb-5 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card title="Distribución de calificaciones por unidades" subtitle={subtitle}>
          <GradesByUnitChart data={summary.porUnidad} />
        </Card>
        <Card title="Proporción del estatus del grupo" subtitle="Clasificación académica actual">
          <div className="flex min-h-[250px] items-center justify-center">
            <StatusDonut
              total={total}
              enRegla={summary.estatus.enRegla}
              enRiesgo={summary.estatus.enRiesgo}
              reprobados={summary.estatus.reprobados}
            />
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card title="Unidades con mayor índice de reprobación" subtitle="Porcentaje sobre el total del grupo">
          {summary.reprobacionPorUnidad.length ? (
            <HorizontalBarChart
              data={summary.reprobacionPorUnidad.map((u) => ({ etiqueta: u.etiqueta, valor: u.porcentaje }))}
              suffix="%"
              ariaLabel="Unidades con mayor índice de reprobación"
            />
          ) : (
            <EmptyState title="Sin calificaciones capturadas" description="Agrega calificaciones por unidad para ver este indicador." />
          )}
        </Card>

        <Card
          title="Acciones prioritarias"
          subtitle="Seguimiento sugerido para esta semana"
          action={
            summary.pendientes > 0 ? (
              <span className="whitespace-nowrap rounded-full bg-brand-tint px-2.5 py-1 text-[10px] font-bold text-brand">
                {summary.pendientes} pendientes
              </span>
            ) : null
          }
        >
          <ul className="space-y-3">
            {summary.acciones.map((a) => (
              <li key={a.id} className="flex items-start gap-3 rounded-xl bg-surface px-4 py-3.5">
                <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${DOT[a.severity]}`} aria-hidden />
                <div>
                  <p className="text-[13px] font-extrabold text-ink">{a.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{a.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href="/alumnos"
            className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200 text-[13px] font-bold text-brand hover:bg-brand-tint"
          >
            Abrir seguimiento de alumnos <ArrowRight size={14} />
          </Link>
        </Card>
      </div>

      <StudentFormModal open={showAdd} onClose={() => setShowAdd(false)} onSaved={(m) => show(m)} />
      <ImportModal open={showImport} onClose={() => setShowImport(false)} />
      <Toast toast={toast} onClose={hide} />
    </>
  );
}
