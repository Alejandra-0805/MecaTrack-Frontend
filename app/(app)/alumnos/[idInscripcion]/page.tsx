"use client";
import { useEffect, useState } from "react";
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
import FollowUpModal from "@/components/features/students/FollowUpModal";
import type { StudentDetail } from "@/interfaces/gateway.interface";
import type { Student } from "@/interfaces/student.interface";
import { formatAverage } from "@/utils/academic";
import { mainRiskFactor } from "@/utils/analytics";

export default function StudentDetailPage() {
  const { idInscripcion } = useParams<{ idInscripcion: string }>();
  const { loading, activeCourse, getStudentDetail, sendAlert, registerReport } = useAppData();
  const { toast, show, hide } = useToast();

  const [detail, setDetail] = useState<StudentDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [sending, setSending] = useState(false);
  const [followUp, setFollowUp] = useState(false);

  const id = Number(idInscripcion);

  useEffect(() => {
    if (loading || !activeCourse) return;
    let cancelled = false;
    setFetching(true);
    setError(null);
    getStudentDetail(id)
      .then((d) => !cancelled && setDetail(d))
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "No se pudo cargar la ficha."))
      .finally(() => !cancelled && setFetching(false));
    return () => {
      cancelled = true;
    };
    // getStudentDetail cambia de identidad en cada render del proveedor; solo importa el alumno y el grupo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, activeCourse?.id, loading]);

  const back = (
    <Link href="/alumnos" className="mb-4 inline-flex items-center gap-2 text-[13px] font-bold text-slate-600 hover:text-ink">
      <ArrowLeft size={15} /> Volver a alumnos
    </Link>
  );

  if (loading || fetching) return <>{back}<p role="status" className="py-24 text-center text-sm text-slate-500">Cargando ficha…</p></>;

  if (!detail || error) {
    return (
      <>
        {back}
        <Card>
          <EmptyState icon={<UserX size={22} />} title="No encontramos a este alumno" description={error ?? "No hay un alumno con ese identificador en el grupo activo."}
            action={<Link href="/alumnos" className="text-sm font-bold text-brand">Ir a la lista de alumnos</Link>} />
        </Card>
      </>
    );
  }

  // Alumno de la lista (trae idAlumno y los datos que necesitan alertas y seguimiento).
  const student: Student | undefined = activeCourse?.students.find((s) => s.idInscripcion === id);

  const doSendAlert = async () => {
    if (!student) return;
    setSending(true);
    try {
      await sendAlert(student, { nivel: detail.riesgo, factor: mainRiskFactor(student), recomendacion: detail.recomendacion ?? undefined });
      show(`Alerta enviada para ${detail.nombre}.`);
    } catch (err) {
      show(err instanceof Error ? err.message : "No se pudo enviar la alerta.", "error");
    } finally {
      setSending(false);
    }
  };

  const doReport = async () => {
    try {
      await registerReport(student ?? null, "Ficha de alumno (PDF)");
    } catch {
      /* el reporte se imprime aunque no se pueda registrar */
    }
    window.print();
  };

  return (
    <div>
      <div className="print:hidden">{back}</div>

      <Card className="mb-5 !p-5 sm:!p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={detail.nombre} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{detail.nombre}</h1>
              <RiskBadge level={detail.riesgo} />
            </div>
            <p className="mt-1.5 text-sm text-slate-500">
              Matrícula {detail.matricula} · Grupo {detail.grupo} · {detail.programa}
            </p>
          </div>
          <div className="rounded-2xl bg-surface px-8 py-4 text-center">
            <p className="text-[32px] font-extrabold leading-none text-brand">{formatAverage(detail.promedio)}</p>
            <p className="mt-1.5 text-[10px] font-bold uppercase tracking-label text-slate-500">Promedio general</p>
          </div>
        </div>
      </Card>

      <div className="mb-5 grid gap-5 lg:grid-cols-[2fr_1fr]">
        <Card title="Trayectoria de rendimiento académico" subtitle="Promedio general por semestre">
          {detail.trayectoria.length ? (
            <PerformanceTrendChart points={detail.trayectoria} />
          ) : (
            <EmptyState title="Sin historial por semestre" description="Aún no hay promedios de semestres anteriores para este alumno." />
          )}
        </Card>

        <Card title="Asistencia acumulada" subtitle={`Periodo ${detail.periodo.toLowerCase()}`} className="flex flex-col">
          <div className="flex flex-1 flex-col items-center justify-center py-6">
            <p className="text-[40px] font-extrabold leading-none text-ink">{detail.asistencia === null ? "—" : `${detail.asistencia}%`}</p>
            <p className="mt-1 text-[11px] text-slate-500">{detail.asistencia === null ? "sin asistencia registrada" : "de asistencia"}</p>
          </div>
          {detail.presentes !== null && detail.ausencias !== null && (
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

      {detail.recomendacion && (
        <section className="mb-5 flex flex-col gap-4 rounded-2xl border border-red-200 bg-brand-tint p-5 sm:flex-row sm:items-center">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-brand text-white"><CircleAlert size={20} /></span>
          <div className="flex-1">
            <p className="text-[11px] font-bold uppercase tracking-label text-brand-dark">Recomendación de intervención</p>
            <p className="mt-1 text-sm leading-6 text-red-900"><b>Atención:</b> {detail.recomendacion}</p>
          </div>
          <Button onClick={doSendAlert} loading={sending} disabled={!student} className="print:hidden">
            <Send size={14} /> Enviar alerta
          </Button>
        </section>
      )}

      <div className="flex flex-wrap justify-end gap-3 print:hidden">
        <Button variant="secondary" onClick={doReport}><Download size={14} /> Generar reporte PDF</Button>
        <Button onClick={() => setFollowUp(true)} disabled={!student}>
          <ClipboardCheck size={14} /> Registrar seguimiento
        </Button>
      </div>

      <FollowUpModal open={followUp} student={student ?? null} onClose={() => setFollowUp(false)} onSaved={(m) => show(m)} />
      <Toast toast={toast} onClose={hide} />
    </div>
  );
}
