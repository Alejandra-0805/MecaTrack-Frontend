"use client";
import { FormEvent, useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import { BookOpen, LogOut, Pencil, ShieldCheck } from "lucide-react";
import { useAppData } from "@/components/providers/AppDataProvider";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";
import Input from "@/components/ui/Input";
import Toast, { useToast } from "@/components/ui/Toast";
import { FieldErrors, hasErrors, validateEmail, validateRequired } from "@/utils/validators";

type Field = "nombre" | "correo" | "departamento";

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="field-label mb-1.5">{label}</p>
      <p className="flex min-h-[46px] items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}

export default function PerfilPage() {
  const { loading, teacher, updateTeacher } = useAppData();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState({ nombre: "", correo: "", departamento: "" });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const { toast, show, hide } = useToast();

  useEffect(() => {
    if (teacher && !editing) setValues({ nombre: teacher.nombre, correo: teacher.correo, departamento: teacher.departamento });
  }, [teacher, editing]);

  if (loading || !teacher) {
    return (
      <>
        <PageHeader eyebrow="Cuenta" title="Mi perfil" description="Información académica, materias asignadas y actividad del periodo." />
        <p role="status" className="py-24 text-center text-sm text-slate-500">Cargando perfil…</p>
      </>
    );
  }

  const set = (f: Field) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [f]: e.target.value }));
  const cancel = () => { setEditing(false); setErrors({}); };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const found: FieldErrors<Field> = {
      nombre: validateRequired(values.nombre, "El nombre"),
      correo: validateEmail(values.correo),
      departamento: validateRequired(values.departamento, "El departamento"),
    };
    setErrors(found);
    if (hasErrors(found)) return;
    setSaving(true);
    try {
      await updateTeacher({ nombre: values.nombre.trim(), correo: values.correo.trim(), departamento: values.departamento.trim() });
      setEditing(false);
      show("Perfil actualizado.");
    } catch (err) {
      show(err instanceof Error ? err.message : "No se pudo guardar el perfil. Inténtalo de nuevo.", "error");
    } finally {
      setSaving(false);
    }
  };

  const totalAlumnos = teacher.carga.reduce((s, c) => s + c.alumnos, 0);
  const stats = [
    { label: "Materias asignadas", value: teacher.carga.length, caption: "Periodo actual" },
    { label: "Alumnos atendidos", value: totalAlumnos, caption: `En ${teacher.carga.length} ${teacher.carga.length === 1 ? "grupo" : "grupos"}` },
    { label: "Alertas abiertas", value: teacher.alertasAbiertas, caption: "Pendientes de seguimiento" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Cuenta"
        title="Mi perfil"
        description="Información académica, materias asignadas y actividad del periodo."
        actions={!editing && <Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={14} /> Editar perfil</Button>}
      />

      <div className="mb-5 grid gap-5 lg:grid-cols-[320px_1fr]">
        <Card className="flex flex-col items-center text-center">
          <Avatar name={teacher.nombre.replace(/^(Dr\.|Dra\.|Mtro\.|Mtra\.|Ing\.)\s*/i, "")} size="xl" />
          <h2 className="mt-4 text-lg font-extrabold tracking-tight text-ink">{teacher.nombre}</h2>
          <p className="mt-1 text-[13px] text-slate-500">{teacher.rol} · {teacher.carrera}</p>
          {teacher.cuentaVerificada && (
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
              <ShieldCheck size={13} /> Cuenta institucional verificada
            </span>
          )}
          <LogoutButton className="mt-6 inline-flex items-center gap-2 text-[13px] font-bold text-slate-500 hover:text-ink md:hidden">
            <LogOut size={15} /> Cerrar sesión
          </LogoutButton>
        </Card>

        <Card
          title="Información profesional"
          subtitle="Datos visibles para coordinación y tutoría"
          action={editing ? <span className="rounded-full bg-brand-tint px-2.5 py-1 text-[10px] font-bold text-brand">Editando</span> : null}
        >
          <form onSubmit={save} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              {editing ? (
                <>
                  <Input label="Nombre completo" value={values.nombre} onChange={set("nombre")} error={errors.nombre} />
                  <Input label="Correo institucional" type="email" value={values.correo} onChange={set("correo")} error={errors.correo} />
                  <div className="sm:col-span-2">
                    <Input label="Departamento" value={values.departamento} onChange={set("departamento")} error={errors.departamento} />
                  </div>
                </>
              ) : (
                <>
                  <ReadOnlyField label="Nombre completo" value={teacher.nombre} />
                  <ReadOnlyField label="Correo institucional" value={teacher.correo} />
                  <div className="sm:col-span-2"><ReadOnlyField label="Departamento" value={teacher.departamento} /></div>
                </>
              )}
            </div>
            <p className="mt-4 text-[12px] text-slate-500">Rol: <b className="text-slate-700">{teacher.rol}</b></p>
            {editing && (
              <div className="mt-5 flex justify-end gap-3">
                <Button variant="secondary" onClick={cancel} disabled={saving}>Cancelar</Button>
                <Button type="submit" loading={saving}>Guardar cambios</Button>
              </div>
            )}
          </form>
        </Card>
      </div>

      <section aria-label="Resumen de actividad" className="mb-5 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line/70 bg-white p-5 shadow-card">
            <p className="text-[10px] font-bold uppercase tracking-label text-slate-500">{s.label}</p>
            <p className="mt-2 text-[34px] font-extrabold leading-none tracking-tight text-ink">{s.value}</p>
            <p className="mt-3 text-xs text-slate-500">{s.caption}</p>
          </div>
        ))}
      </section>

      <Card title="Carga académica actual" subtitle={teacher.periodoActivo} action={<span className="text-xs font-bold text-slate-500">{teacher.carga.length} materias</span>}>
        <ul className="grid gap-4 md:grid-cols-3">
          {teacher.carga.map((c) => (
            <li key={c.materia} className="flex items-start gap-3 rounded-xl bg-surface p-4">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand"><BookOpen size={18} /></span>
              <div>
                <p className="text-[13px] font-extrabold text-ink">{c.materia}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Grupo {c.grupo} · {c.alumnos} alumnos</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <Toast toast={toast} onClose={hide} />
    </>
  );
}
