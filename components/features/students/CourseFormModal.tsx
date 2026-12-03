"use client";
import { FormEvent, useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useAppData } from "@/components/providers/AppDataProvider";
import { validateRequired } from "@/utils/validators";

interface CourseFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
}

/** Alta de una materia/grupo (p. ej. «Cálculo de varias variables · 4° B»). */
export default function CourseFormModal({ open, onClose, onSaved }: CourseFormModalProps) {
  const { createCourse } = useAppData();
  const [materia, setMateria] = useState("");
  const [grupo, setGrupo] = useState("");
  const [errors, setErrors] = useState<{ materia?: string; grupo?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMateria("");
    setGrupo("");
    setErrors({});
    setSubmitError(null);
    setSaving(false);
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = {
      materia: validateRequired(materia, "La materia"),
      grupo: validateRequired(grupo, "El grupo"),
    };
    setErrors(found);
    setSubmitError(null);
    if (found.materia || found.grupo) return;

    setSaving(true);
    try {
      await createCourse({ materia, grupo });
      onSaved(`Grupo ${materia.trim()} · ${grupo.trim()} listo.`);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "No se pudo crear el grupo. Inténtalo de nuevo.");
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} locked={saving} title="Nueva materia / grupo" description="Después podrás agregar alumnos o importar el acta.">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input label="Materia" placeholder="Ej. Cálculo de varias variables" value={materia} onChange={(e) => setMateria(e.target.value)} error={errors.materia} />
        <Input label="Grupo" placeholder="Ej. 4° B" value={grupo} onChange={(e) => setGrupo(e.target.value)} error={errors.grupo} />

        {submitError && (
          <p role="alert" className="rounded-xl bg-brand-tint px-4 py-3 text-[13px] font-medium text-bad">{submitError}</p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>Crear grupo</Button>
        </div>
      </form>
    </Modal>
  );
}
