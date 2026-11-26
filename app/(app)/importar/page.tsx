"use client";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import ImportWizard from "@/components/features/import/ImportWizard";
import { PASSING_GRADE } from "@/utils/academic";

export default function ImportarPage() {
  const router = useRouter();
  return (
    <>
      <PageHeader
        eyebrow="Gestión de datos"
        title="Importar datos"
        description="Sube el acta de calificaciones de tu grupo en Excel (.xlsx) o CSV para crear o actualizar el grupo."
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,640px)_1fr]">
        <Card>
          <ImportWizard onCancel={() => router.push("/panel")} onImported={() => router.push("/panel")} />
        </Card>
        <Card title="Formato esperado" subtitle="Como el acta «Mecatrónica-Inglés VI 7B»">
          <ul className="space-y-2.5 text-[13px] leading-5 text-slate-600">
            <li>Datos del grupo arriba: <b>Programa académico, Asignatura, Periodo, Grupo</b>.</li>
            <li>Una fila de encabezados con <b>MATRICULA</b> y <b>NOMBRE DEL ALUMNO</b>.</li>
            <li>Calificaciones en <b>C 1, C 2, C 3</b> (también se guardan REC 1-3, CALIFICACIÓN y EXTRA). La <b>asistencia</b> es opcional.</li>
            <li>Escala de <b>10 a 100</b>. Desde <b>{PASSING_GRADE}</b> es aprobatoria; de 69 a 10 es reprobatoria.</li>
            <li>Las columnas auxiliares y las filas sin matrícula (firmas, renglones vacíos) se ignoran.</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
