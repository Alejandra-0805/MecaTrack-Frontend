"use client";
import { DragEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, FileSpreadsheet, TriangleAlert, Upload } from "lucide-react";
import Button from "@/components/ui/Button";
import { useAppData } from "@/components/providers/AppDataProvider";
import type { ParsedGradesSheet } from "@/interfaces/import.interface";
import Select from "@/components/ui/Select";
import { USE_MOCKS } from "@/lib/config";
import { buildImportPlan } from "@/lib/import/serverRules";
import { ImportError, parseGradesMatrix } from "@/lib/import/parseGradesSheet";
import { readFileToMatrix } from "@/lib/import/readSpreadsheet";
import { PASSING_GRADE, formatAverage, studentAverage } from "@/utils/academic";
import { pluralize } from "@/utils/formatters";

const STEPS = ["1. Archivo", "2. Columnas", "3. Confirmar"];
/** Valor especial del selector: crear la materia/grupo que indica el archivo. */
const NEW_GROUP = "__nuevo__";

interface ImportWizardProps {
  onCancel: () => void;
  onImported: () => void;
}

export default function ImportWizard({ onCancel, onImported }: ImportWizardProps) {
  const { importFile, courses, activeCourse } = useAppData();
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedGradesSheet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [destinoId, setDestinoId] = useState<string>("");

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setParsed(null);
    setFileName(file.name);
    setReading(true);
    try {
      const matrix = await readFileToMatrix(file);
      setParsed(parseGradesMatrix(matrix));
    } catch (err) {
      setFileName(null);
      setError(err instanceof ImportError ? err.message : "No se pudo leer el archivo. Verifica el formato e inténtalo de nuevo.");
    } finally {
      setReading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const fileMateria = parsed?.meta.asignatura?.trim();
  const fileGrupo = parsed?.meta.grupo?.trim();
  const canCreate = !!fileMateria && !!fileGrupo;

  // Modo API: por defecto se usa el grupo que coincide con el archivo; si no existe, se crea al confirmar.
  useEffect(() => {
    if (!parsed || USE_MOCKS) return;
    // Se comparan sin acentos, espacios ni símbolos: «7° B» y «7B» son el mismo grupo.
    const norm = (v?: string) =>
      (v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const sameGroup = (c: { materia: string; grupo: string }) => {
      const m = norm(c.materia);
      const a = norm(parsed.meta.asignatura);
      return norm(c.grupo) === norm(parsed.meta.grupo) && !!a && (m.includes(a) || a.includes(m));
    };
    const match = courses.find(sameGroup);
    const fallback = canCreate ? NEW_GROUP : (activeCourse ?? courses[0])?.id ?? "";
    setDestinoId(match?.id ?? fallback);
  }, [parsed, courses, activeCourse, canCreate]);

  const destinoOptions = [
    ...(canCreate ? [{ value: NEW_GROUP, label: `➕ Crear «${fileMateria} · ${fileGrupo}»` }] : []),
    ...courses.map((c) => ({ value: c.id, label: `${c.materia} · ${c.grupo}` })),
  ];
  const creating = destinoId === NEW_GROUP;

  const plan = parsed ? buildImportPlan(parsed.alumnos) : null;
  const apiBlocked = !USE_MOCKS && !!parsed && (!plan || plan.filas.length === 0 || !destinoId || (creating && !canCreate));

  const confirm = async () => {
    if (!parsed || !fileName) return;
    setSaving(true);
    setError(null);
    try {
      await importFile({ parsed, fileName, destino: creating ? undefined : courses.find((c) => c.id === destinoId) });
      onImported();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar la importación. Inténtalo de nuevo.");
      setSaving(false);
    }
  };

  const averages = parsed?.alumnos.map(studentAverage).filter((a): a is number => a !== null) ?? [];
  const groupAverage = averages.length ? averages.reduce((s, a) => s + a, 0) / averages.length : null;
  const failing = averages.filter((a) => a < PASSING_GRADE).length;
  const canContinue = !!parsed && !reading && !(step === 2 && apiBlocked);
  const primaryLabel = step === 2 || !parsed ? "Confirmar importación" : "Continuar";

  return (
    <div>
      {/* Pasos */}
      <ol className="mb-5 grid grid-cols-3 gap-2" aria-label="Pasos de la importación">
        {STEPS.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? "step" : undefined}
            className={`rounded-lg px-2 py-2 text-center text-[11px] font-bold ${
              i === step ? "bg-brand-tint text-brand" : i < step ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            {label}
          </li>
        ))}
      </ol>

      {/* Paso 1 */}
      {step === 0 && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex min-h-[170px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragging ? "border-brand bg-brand-soft" : "border-red-200 bg-brand-tint"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.csv"
            className="sr-only"
            id="import-file"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand shadow-sm">
            {parsed ? <Check size={20} /> : <Upload size={20} />}
          </span>
          {reading ? (
            <p className="text-sm font-bold text-ink">Leyendo archivo…</p>
          ) : parsed ? (
            <>
              <p className="flex items-center gap-2 text-sm font-extrabold text-ink"><FileSpreadsheet size={16} className="text-brand" /> {fileName}</p>
              <p className="mt-1 text-xs text-slate-600">{pluralize(parsed.alumnos.length, "alumno detectado", "alumnos detectados")}</p>
              <label htmlFor="import-file" className="mt-3 cursor-pointer text-xs font-bold text-brand underline-offset-2 hover:underline">
                Elegir otro archivo
              </label>
            </>
          ) : (
            <>
              <label htmlFor="import-file" className="cursor-pointer text-sm font-extrabold text-ink">Arrastra tu archivo aquí</label>
              <label htmlFor="import-file" className="mt-1 cursor-pointer text-[11px] text-slate-500">
                o haz clic para seleccionar · <span className="font-semibold">.xlsx y .csv</span>
              </label>
            </>
          )}
        </div>
      )}

      {/* Paso 2 */}
      {step === 1 && parsed && (
        <div className="space-y-4">
          <div className="rounded-xl border border-line p-4">
            <p className="text-[10px] font-bold uppercase tracking-label text-slate-500">Datos del grupo detectados</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
              {[
                ["Programa", parsed.meta.programa],
                ["Asignatura", parsed.meta.asignatura],
                ["Grupo", parsed.meta.grupo],
                ["Periodo", parsed.meta.periodo],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] text-slate-500">{k}</dt>
                  <dd className="font-bold text-ink">{v || "No indicado"}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="overflow-hidden rounded-xl border border-line">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-surface text-[10px] font-bold uppercase tracking-label text-slate-500">
                <tr><th className="px-4 py-2.5">Columna del archivo</th><th className="px-4 py-2.5">Se usa como</th></tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {parsed.columnas.map((c) => (
                  <tr key={c.encabezado}>
                    <td className="px-4 py-2 font-semibold text-ink">{c.encabezado}</td>
                    <td className="px-4 py-2 text-slate-600">
                      {c.campo}
                      {!c.usado && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">solo se guarda</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {parsed.columnasIgnoradas.length > 0 && (
            <p className="text-[11px] text-slate-500">
              Se ignoraron columnas no reconocidas: {parsed.columnasIgnoradas.join(", ")}.
            </p>
          )}
        </div>
      )}

      {/* Paso 3 */}
      {step === 2 && parsed && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Alumnos", value: parsed.alumnos.length },
              { label: "Promedio", value: formatAverage(groupAverage, 1) },
              { label: `Promedio < ${PASSING_GRADE}`, value: failing },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-surface px-4 py-3">
                <p className="text-xl font-extrabold text-ink">{s.value}</p>
                <p className="text-[11px] text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
          {USE_MOCKS ? (
            <p className="text-[13px] text-slate-600">
              Se creará (o actualizará) el grupo <b>{parsed.meta.asignatura ?? "sin asignatura"} · {parsed.meta.grupo ?? "sin grupo"}</b>
              {parsed.meta.periodo ? <> del periodo <b>{parsed.meta.periodo}</b></> : null}. Si ya existe un grupo igual, sus alumnos se reemplazan.
            </p>
          ) : (
            <>
              <Select
                label="Grupo destino"
                value={destinoId}
                onChange={(e) => setDestinoId(e.target.value)}
                options={destinoOptions}
              />
              <p className="text-[12px] text-slate-500">
                El archivo indica: <b>{parsed.meta.asignatura ?? "sin asignatura"} · {parsed.meta.grupo ?? "sin grupo"}</b>.{" "}
                {creating
                  ? "Esa materia aún no existe: se creará automáticamente al confirmar."
                  : canCreate
                    ? "Puedes importarlo a un grupo existente o crear uno nuevo con los datos del archivo."
                    : "El archivo no indica materia y grupo, elige un grupo existente."}
              </p>
              {plan && plan.omitidos.length > 0 && (
                <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-[12px] text-amber-800">
                  {pluralize(plan.omitidos.length, "alumno no trae", "alumnos no traen")} matrícula o nombre y no se importará.
                </p>
              )}
              {plan && (plan.sinAsistencia > 0 || plan.sinCalificaciones > 0) && (
                <div role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-[12px] text-amber-800">
                  <p className="font-bold">Datos faltantes</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5">
                    {plan.sinAsistencia > 0 && (
                      <li>
                        {pluralize(plan.sinAsistencia, "alumno no trae", "alumnos no traen")} asistencia: no se evaluará ese factor de riesgo
                        hasta que la captures (se mostrará 0 %).
                      </li>
                    )}
                    {plan.sinCalificaciones > 0 && (
                      <li>
                        {pluralize(plan.sinCalificaciones, "alumno no trae", "alumnos no traen")} ninguna calificación: quedarán con promedio 0.
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Avisos del archivo */}
      {parsed && parsed.problemas.length > 0 && step > 0 && (
        <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-[12px] text-amber-800">
          <p className="mb-1 flex items-center gap-1.5 font-bold"><TriangleAlert size={14} /> {pluralize(parsed.problemas.length, "aviso", "avisos")}</p>
          <ul className="max-h-24 list-disc space-y-0.5 overflow-y-auto pl-5">
            {parsed.problemas.map((p, i) => (
              <li key={i}>{p.fila ? `Fila ${p.fila}: ` : ""}{p.mensaje}</li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-brand-tint px-4 py-3 text-[13px] font-medium text-bad">{error}</p>
      )}

      <div className="mt-6 flex items-center justify-end gap-3">
        {step > 0 && (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={saving} className="mr-auto">
            <ArrowLeft size={14} /> Atrás
          </Button>
        )}
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancelar</Button>
        <Button
          disabled={!canContinue}
          loading={saving}
          onClick={step === 2 ? confirm : () => setStep((s) => s + 1)}
        >
          {primaryLabel}
        </Button>
      </div>
    </div>
  );
}
