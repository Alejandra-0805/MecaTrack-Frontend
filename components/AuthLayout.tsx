import { ReactNode } from "react";
import Link from "next/link";
import { GraduationCap, Settings, Gauge, ShieldCheck } from "lucide-react";

const STATS = [
  { value: "32", label: "Alumnos activos" },
  { value: "94%", label: "Datos completos" },
  { value: "5", label: "Alertas abiertas" },
];


/** Pantalla dividida: panel institucional rojo + formulario (login y registro). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-surface">
      {/* Panel institucional */}
      <aside className="relative hidden w-[52.5%] flex-col bg-brand px-12 py-12 text-white lg:flex xl:px-20">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand">
            <GraduationCap size={22} />
          </span>
          <div>
            <p className="text-[15px] font-extrabold leading-tight">MecaTrack</p>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/90">Monitor académico</p>
          </div>
        </div>

        <div className="mt-14 flex flex-1 flex-col">
          <div className="relative h-24 w-24">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-xl">
              <Settings size={38} strokeWidth={1.6} />
            </div>
            <span className="absolute -bottom-1 -right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand shadow-lg">
              <Gauge size={18} />
            </span>
          </div>

          <p className="mt-9 text-xs font-bold uppercase tracking-[0.2em]">Ingeniería en Mecatrónica</p>
          <h2 className="mt-5 max-w-[640px] text-[40px] font-extrabold leading-[1.08] tracking-tight xl:text-[48px]">
            Decisiones académicas basadas en evidencia.
          </h2>
          <p className="mt-6 max-w-[520px] text-[17px] leading-7 text-white/85">
            Detecta riesgos a tiempo, acompaña a cada estudiante y fortalece la permanencia académica desde un solo espacio.
          </p>

          <div className="mt-10 grid max-w-[520px] grid-cols-3 gap-3">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/15 bg-white/10 px-4 py-4">
                <p className="text-xl font-extrabold">{s.value}</p>
                <p className="mt-1 text-[11px] text-white/85">{s.label}</p>
              </div>
            ))}
          </div>

          <p className="mt-auto flex items-center gap-2 pt-10 text-[12.5px] text-white/90">
            <ShieldCheck size={15} /> Información académica protegida
          </p>
        </div>
      </aside>

      {/* Formulario */}
      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[460px]">
          {/* Marca en móvil/tablet (el panel rojo se oculta) */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
              <GraduationCap size={22} />
            </span>
            <div>
              <p className="text-[15px] font-extrabold leading-tight text-ink">MecaTrack</p>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-brand">Monitor académico</p>
            </div>
          </div>

          <p className="eyebrow tracking-[0.18em]">Portal docente</p>
          {children}
        </div>
      </main>
    </div>
  );
}

/** Pestañas Iniciar sesión / Crear cuenta. */
export function AuthTabs({ active }: { active: "login" | "register" }) {
  const base = "flex h-10 flex-1 items-center justify-center rounded-lg text-sm font-bold transition-colors";
  return (
    <nav aria-label="Acceso" className="mt-6 flex rounded-xl bg-segment p-1">
      <Link
        href="/login"
        aria-current={active === "login" ? "page" : undefined}
        className={`${base} ${active === "login" ? "bg-white text-brand shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
      >
        Iniciar sesión
      </Link>
      <Link
        href="/register"
        aria-current={active === "register" ? "page" : undefined}
        className={`${base} ${active === "register" ? "bg-white text-brand shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
      >
        Crear cuenta
      </Link>
    </nav>
  );
}
