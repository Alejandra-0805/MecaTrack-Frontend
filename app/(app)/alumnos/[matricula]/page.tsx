"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CircleAlert, ClipboardCheck, Download, Send, UserX } from "lucide-react";
import { useAppData } from "@/components/providers/AppDataProvider";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import RiskBadge from "@/components/ui/RiskBadge";
import Toast, { useToast } from "@/components/ui/Toast";
import PerformanceTrendChart from "@/components/charts/PerformanceTrendChart";
import { buildRecommendation } from "@/utils/analytics";
import { formatAverage, riskLevel, studentAverage } from "@/utils/academic";

export default function StudentDetailPage() {
  const { matricula } = useParams<{ matricula: string }>();
  const { loading, activeCourse } = useAppData();
  const { toast, show, hide } = useToast();

  const student = useMemo(() => activeCourse?.students.find((s) => s.matricula === matricula) ?? null, [activeCourse, matricula]);

  const back = (
    <Link href="/alumnos" className="mb-4 inline-flex items-center gap-2 text-[13px] font-bold text-slate-600 hover:text-ink">
      <ArrowLeft size={15} /> Volver a alumnos
    </Link>
  );

  if (loading) return <>{back}<p role="status" className="py-24 text-center text-sm text-slate-500">Cargando ficha…</p></>;

  if (!activeCourse || !student) {
    return (
      <>
        {back}
        <Card>
          <EmptyState icon={<UserX size={22} />} title="No encontramos a este alumno" description={`No hay un alumno con matrícula ${matricula} en el grupo activo.`}
            action={<Link href="/alumnos" className="text-sm font-bold text-brand">Ir a la lista de alumnos</Link>} />
        </Card>
      </>
    );
  }

  const promedio = studentAverage(student);
  const recommendation = buildRecommendation(student, activeCourse);
  const detail = student.asistenciaDetalle;

  return (
    <div>
      <div className="print:hidden">{back}</div>

      <Card className="mb-5 !p-5 sm:!p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={student.nombre} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{student.nombre}</h1>
              <RiskBadge level={riskLevel(student)} />
            </div>
            <p className="mt-1.5 text-sm text-slate-500">
              Matrícula {student.matricula} · Grupo {activeCourse.grupo} · {activeCourse.programa}
            </p>
          </div>
          <div className="rounded-2xl bg-surface px-8 py-4 text-center">
            <p className="text-[32px] font-extrabold leading-none text-brand">{formatAverage(promedio)}</p>
            <p className="mt-1.5 text-[10px] font-bold uppercase tracking-label text-slate-500">Promedio general</p>
          </div>
        </div>
      </Card>

      <div className="mb-5 grid gap-5 lg:grid-cols-[2fr_1fr]">
        <Card title="Trayectoria de rendimiento académico" subtitle="Promedio general por semestre">
          {student.historialSemestres?.length ? (
            <PerformanceTrendChart values={student.historialSemestres} />
          ) : (
            <EmptyState title="Sin historial por semestre" description="Aún no hay promedios de semestres anteriores para este alumno." />
          )}
        </Card>

        <Card title="Asistencia acumulada" subtitle={`Periodo ${activeCourse.periodo.toLowerCase()}`} className="flex flex-col">
          <div className="flex flex-1 flex-col items-center justify-center py-6">
            <p className="text-[40px] font-extrabold leading-none text-ink">{student.asistencia === null ? "—" : `${student.asistencia}%`}</p>
            <p className="mt-1 text-[11px] text-slate-500">{student.asistencia === null ? "sin asistencia registrada" : "de asistencia"}</p>
          </div>
          {detail && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-surface py-3 text-center">
                <p className="text-lg font-extrabold text-ink">{detail.presentes}</p>
                <p className="text-[11px] text-slate-500">Asistencias</p>
              </div>
              <div className="rounded-xl bg-brand-tint py-3 text-center">
                <p className="text-lg font-extrabold text-ink">{detail.ausencias}</p>
                <p className="text-[11px] font-semibold text-brand">Ausencias</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {recommendation && (
        <section className="mb-5 flex flex-col gap-4 rounded-2xl border border-red-200 bg-brand-tint p-5 sm:flex-row sm:items-center">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-brand text-white"><CircleAlert size={20} /></span>
          <div className="flex-1">
            <p className="text-[11px] font-bold uppercase tracking-label text-brand-dark">Recomendación de intervención</p>
            <p className="mt-1 text-sm leading-6 text-red-900"><b>Atención:</b> {recommendation}</p>
          </div>
          <Button onClick={() => show(`Alerta registrada para ${student.nombre}. (Simulado: aún no hay backend que la envíe.)`)} className="print:hidden">
            <Send size={14} /> Enviar alerta
          </Button>
        </section>
      )}

      <div className="flex flex-wrap justify-end gap-3 print:hidden">
        <Button variant="secondary" onClick={() => window.print()}><Download size={14} /> Generar reporte PDF</Button>
        <Button onClick={() => show("Seguimiento registrado. (Simulado: aún no hay backend que lo guarde.)")}>
          <ClipboardCheck size={14} /> Registrar seguimiento
        </Button>
      </div>
      <Toast toast={toast} onClose={hide} />
    </div>
  );
}
