"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import { ChartColumn, FileSpreadsheet, GraduationCap, LayoutGrid, LogOut, User, Users } from "lucide-react";

export const NAV = [
  { href: "/panel", icon: LayoutGrid, label: "Panel general", short: "Panel" },
  { href: "/alumnos", icon: Users, label: "Alumnos", short: "Alumnos" },
  { href: "/indicadores", icon: ChartColumn, label: "Indicadores de riesgo", short: "Riesgo" },
  { href: "/importar", icon: FileSpreadsheet, label: "Importar datos", short: "Importar" },
  { href: "/perfil", icon: User, label: "Mi perfil", short: "Perfil" },
] as const;

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white shadow-brand">
        <GraduationCap size={21} />
      </span>
      <div>
        <p className="text-[17px] font-extrabold leading-tight tracking-tight text-ink">MecaTrack</p>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">Monitor académico</p>
      </div>
    </div>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Escritorio / tablet */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white px-4 py-5 print:hidden md:flex">
        <BrandMark className="px-2" />

        <p className="mb-3 mt-9 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Gestión académica</p>
        <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Principal">
          {NAV.map(({ href, icon: Icon, label }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                  active ? "bg-brand text-white shadow-brand" : "text-slate-600 hover:bg-slate-100 hover:text-ink"
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} className="flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <LogoutButton className="flex h-11 w-full items-center gap-3 rounded-xl px-3.5 text-left text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink">
          <LogOut size={18} /> Cerrar sesión
        </LogoutButton>
      </aside>

      {/* Móvil: barra inferior (mismo patrón que el proyecto anterior) */}
      <nav
        aria-label="Principal"
        className="safe-bottom print:hidden fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-line bg-white/95 px-1 pt-1.5 backdrop-blur md:hidden"
      >
        {NAV.map(({ href, icon: Icon, short }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 ${
                active ? "text-brand" : "text-slate-500"
              }`}
            >
              <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-brand-soft" : ""}`}>
                <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
              </span>
              <span className={`truncate text-[10px] ${active ? "font-bold" : "font-medium"}`}>{short}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
