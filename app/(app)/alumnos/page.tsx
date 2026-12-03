"use client";
import { useMemo, useState } from "react";
import { Filter, FolderPlus, Search, Upload, UserPlus, Users } from "lucide-react";
import { useAppData } from "@/components/providers/AppDataProvider";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import FilterPills from "@/components/ui/FilterPills";
import Toast, { useToast } from "@/components/ui/Toast";
import StudentsTable from "@/components/features/students/StudentsTable";
import StudentFormModal from "@/components/features/students/StudentFormModal";
import CourseFormModal from "@/components/features/students/CourseFormModal";
import ImportModal from "@/components/features/import/ImportModal";
import { StudentFilter, useStudentFilter } from "@/hooks/useStudentFilter";
import type { Student } from "@/interfaces/student.interface";
import { buildRiskRows } from "@/utils/analytics";
import { pluralize } from "@/utils/formatters";

const FILTERS: { value: StudentFilter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "riesgo", label: "En riesgo (Van mal)" },
  { value: "aprobados", label: "Aprobados (Van bien)" },
];

export default function AlumnosPage() {
  const { loading: initialLoading, courseLoading, loadError, activeCourse } = useAppData();
  const loading = initialLoading || courseLoading;
  const rows = useMemo(() => buildRiskRows(activeCourse?.students ?? []), [activeCourse]);
  const { query, setQuery, filter, setFilter, filtered } = useStudentFilter(rows);

  const [showImport, setShowImport] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showCourse, setShowCourse] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [updatedAt] = useState(() => new Date());
  const { toast, show, hide } = useToast();

  const openNew = () => { setEditing(null); setShowForm(true); };
  const openEdit = (s: Student) => { setEditing(s); setShowForm(true); };
  const time = updatedAt.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });

  return (
    <>
      <PageHeader
        eyebrow="Gestión de datos"
        title="Alumnos del grupo"
        description="Administra calificaciones, asistencia y seguimiento individual."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowCourse(true)}><FolderPlus size={15} /> Nuevo grupo</Button>
            <Button variant="secondary" onClick={() => setShowImport(true)}><Upload size={15} /> Importar</Button>
            <Button onClick={openNew} disabled={!activeCourse}><UserPlus size={15} /> Nuevo alumno</Button>
          </>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-line/70 bg-white shadow-card">
        <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-[300px]">
            <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre o matrícula..."
              aria-label="Buscar alumno"
              className="h-10 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-[13px] placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div className="flex items-center gap-3">
            <Filter size={15} className="hidden text-slate-400 sm:block" aria-hidden />
            <FilterPills ariaLabel="Filtrar alumnos" options={FILTERS} value={filter} onChange={setFilter} />
          </div>
        </div>

        {loading ? (
          <p role="status" className="py-16 text-center text-sm text-slate-500">Cargando alumnos…</p>
        ) : loadError && !activeCourse ? (
          <EmptyState icon={<Users size={22} />} title="No pudimos cargar los alumnos" description={loadError} />
        ) : !activeCourse ? (
          <EmptyState
            icon={<Users size={22} />}
            title="Todavía no tienes materias"
            description="Crea tu primera materia y grupo, o importa el acta de calificaciones: si la materia del archivo no existe, se crea sola."
            action={<Button onClick={() => setShowCourse(true)}><FolderPlus size={15} /> Nueva materia / grupo</Button>}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<Users size={22} />}
            title="Todavía no hay alumnos"
            description={`Agrega alumnos a ${activeCourse.materia} · ${activeCourse.grupo} o importa el acta de calificaciones.`}
            action={<Button onClick={openNew}><UserPlus size={15} /> Nuevo alumno</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Search size={22} />}
            title="Sin resultados"
            description="Ningún alumno coincide con la búsqueda o el filtro."
            action={<Button variant="secondary" onClick={() => { setQuery(""); setFilter("todos"); }}>Limpiar filtros</Button>}
          />
        ) : (
          <StudentsTable rows={filtered} grupo={activeCourse.grupo} onEdit={openEdit} />
        )}

        {!loading && activeCourse && (
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5 text-[11px] text-slate-500">
            <span>{pluralize(filtered.length, "alumno encontrado", "alumnos encontrados")}</span>
            <span>Actualizado hoy, {time} h</span>
          </footer>
        )}
      </section>

      <StudentFormModal open={showForm} onClose={() => setShowForm(false)} student={editing} onSaved={(m) => show(m)} />
      <CourseFormModal open={showCourse} onClose={() => setShowCourse(false)} onSaved={(m) => show(m)} />
      <ImportModal open={showImport} onClose={() => setShowImport(false)} />
      <Toast toast={toast} onClose={hide} />
    </>
  );
}
