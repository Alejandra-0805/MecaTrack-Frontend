"use client";
import { FormEvent, useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useAppData } from "@/components/providers/AppDataProvider";
import type { Student } from "@/interfaces/student.interface";
import { validateRequired } from "@/utils/validators";

interface FollowUpModalProps {
  open: boolean;
  student: Student | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

/** Registro de seguimiento: el backend exige un tipo y unas notas (ambos obligatorios). */
export default function FollowUpModal({ open, student, onClose, onSaved }: FollowUpModalProps) {
  const { registerFollowUp } = useAppData();
  const [tipo, setTipo] = useState("");
  const [notas, setNotas] = useState("");
  const [errors, setErrors] = useState<{ tipo?: string; notas?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTipo("");
      setNotas("");
      setErrors({});
      setSubmitError(null);
      setSaving(false);
    }
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = { tipo: validateRequired(tipo, "El tipo de seguimiento"), notas: validateRequired(notas, "Las notas") };
    setErrors(found);
    if (found.tipo || found.notas || !student) return;
    setSaving(true);
    setSubmitError(null);
    try {
      await registerFollowUp(student, { tipo: tipo.trim(), notas: notas.trim() });
      onSaved("Seguimiento registrado.");
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "No se pudo registrar el seguimiento.");
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} locked={saving} title="Registrar seguimiento" description={student ? `Alumno: ${student.nombre}` : undefined}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label="Tipo de seguimiento" placeholder="Ej. Tutoría, asesoría, llamada" value={tipo} onChange={(e) => setTipo(e.target.value)} error={errors.tipo} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="followup-notes" className="field-label">Notas</label>
          <textarea
            id="followup-notes"
            rows={4}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Acuerdos, observaciones o próximos pasos…"
            aria-invalid={!!errors.notas}
            className={`w-full resize-none rounded-xl border bg-white p-4 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.notas ? "border-bad focus:ring-bad/25" : "border-line focus:border-brand focus:ring-brand/20"
            }`}
          />
          {errors.notas && <p className="text-xs text-bad">{errors.notas}</p>}
        </div>
        {submitError && <p role="alert" className="rounded-xl bg-brand-tint px-4 py-3 text-[13px] font-medium text-bad">{submitError}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>Guardar seguimiento</Button>
        </div>
      </form>
    </Modal>
  );
}
