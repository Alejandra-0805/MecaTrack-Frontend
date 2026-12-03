"use client";
import { FormEvent, useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useAppData } from "@/components/providers/AppDataProvider";
import type { Student, StudentInput } from "@/interfaces/student.interface";
import { USE_MOCKS } from "@/lib/config";
import {
  FieldErrors,
  hasErrors,
  validateAttendance,
  validateGrade,
  validateMatricula,
  validateRequired,
} from "@/utils/validators";

type Field = "matricula" | "nombre" | "u1" | "u2" | "u3" | "asistencia";

interface StudentFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Si se pasa un alumno, el modal funciona en modo edición. */
  student?: Student | null;
  onSaved: (message: string) => void;
}

const str = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));
const num = (s: string) => (s.trim() === "" ? null : Number(s));

/** En modo API, una unidad ya capturada no se puede dejar vacía: el servidor no la borra y el promedio quedaría mal. */
const keepCaptured = (value: string, previous: number | null | undefined) =>
  !USE_MOCKS && previous !== null && previous !== undefined && value.trim() === ""
    ? "Ya estaba capturada."
    : undefined;

export default function StudentFormModal({ open, onClose, student, onSaved }: StudentFormModalProps) {
  const { activeCourse, addStudent, updateStudent } = useAppData();
  const editing = !!student;
  // En modo API, el servidor solo permite cambiar calificaciones y asistencia.
  const identityLocked = editing && !USE_MOCKS;

  const [values, setValues] = useState({ matricula: "", nombre: "", u1: "", u2: "", u3: "", asistencia: "" });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValues({
      matricula: student?.matricula ?? "",
      nombre: student?.nombre ?? "",
      u1: str(student?.unidades[0]),
      u2: str(student?.unidades[1]),
      u3: str(student?.unidades[2]),
      asistencia: str(student?.asistencia),
    });
    setErrors({});
    setSubmitError(null);
    setSaving(false);
  }, [open, student]);

  const set = (field: Field) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found: FieldErrors<Field> = {
      matricula: validateMatricula(values.matricula),
      nombre: validateRequired(values.nombre, "El nombre"),
      u1: keepCaptured(values.u1, student?.unidades[0]) ?? validateGrade(values.u1),
      u2: keepCaptured(values.u2, student?.unidades[1]) ?? validateGrade(values.u2),
      u3: keepCaptured(values.u3, student?.unidades[2]) ?? validateGrade(values.u3),
      asistencia: validateAttendance(values.asistencia),
    };
    setErrors(found);
    setSubmitError(null);
    if (hasErrors(found)) return;
    if (!USE_MOCKS && [values.u1, values.u2, values.u3].every((v) => v.trim() === "")) {
      setSubmitError("Captura al menos una calificación: sin ninguna, el servidor guarda promedio 0.");
      return;
    }

    const input: StudentInput = {
      matricula: values.matricula.trim(),
      nombre: values.nombre.trim().replace(/\s+/g, " "),
      unidades: [num(values.u1), num(values.u2), num(values.u3)],
      asistencia: num(values.asistencia),
    };

    setSaving(true);
    try {
      if (editing && student) await updateStudent(student, input);
      else await addStudent(input);
      onSaved(editing ? "Cambios guardados." : `Alumno ${input.nombre} agregado.`);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "No se pudo guardar. Inténtalo de nuevo.");
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      locked={saving}
      title={editing ? "Editar calificaciones" : "Agregar alumno manualmente"}
      description="Captura la información académica requerida."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Matrícula" placeholder="Ej. 261075" inputMode="numeric" value={values.matricula} onChange={set("matricula")} error={errors.matricula} disabled={identityLocked} />
          <Input label="Nombre completo" placeholder="Nombre y apellidos" value={values.nombre} onChange={set("nombre")} error={errors.nombre} disabled={identityLocked} />
        </div>
        <Input label="Materia asignada" value={activeCourse?.materia ?? ""} disabled readOnly />

        <p className="pt-1 text-[10px] font-bold uppercase tracking-label text-slate-500">Calificaciones por unidad</p>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <Input label="Unidad 1" type="number" inputMode="decimal" placeholder="80" min={10} max={100} value={values.u1} onChange={set("u1")} error={errors.u1} />
          <Input label="Unidad 2" type="number" inputMode="decimal" placeholder="80" min={10} max={100} value={values.u2} onChange={set("u2")} error={errors.u2} />
          <Input label="Unidad 3" type="number" inputMode="decimal" placeholder="80" min={10} max={100} value={values.u3} onChange={set("u3")} error={errors.u3} />
        </div>
        <Input label="Asistencia (%)" type="number" inputMode="decimal" placeholder="Opcional" min={0} max={100} value={values.asistencia} onChange={set("asistencia")} error={errors.asistencia} />

        {submitError && (
          <p role="alert" className="rounded-xl bg-brand-tint px-4 py-3 text-[13px] font-medium text-bad">
            {submitError}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? "Guardar cambios" : "Guardar alumno"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
