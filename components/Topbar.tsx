"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, User } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import LogoutButton from "@/components/LogoutButton";
import { BrandMark } from "@/components/AppSidebar";
import { useAppData } from "@/components/providers/AppDataProvider";

export default function Topbar() {
  const { teacher, activeCourse } = useAppData();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const nombre = teacher?.nombre ?? "—";
  const carreraCorta = (teacher?.carrera ?? "").replace(/^Ingeniería en /, "");

  return (
    <header className="safe-top print:hidden sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:h-20 sm:px-8">
      {/* Móvil: marca; desde md: contexto del programa */}
      <BrandMark className="md:hidden [&_p:first-child]:text-[15px]" />
      <div className="hidden md:block">
        <p className="text-[15px] font-extrabold tracking-tight text-ink">{activeCourse?.programa ?? teacher?.carrera ?? "MecaTrack"}</p>
        <p className="text-xs text-slate-500">Panel docente · Periodo activo</p>
      </div>

      <div ref={ref} className="relative flex items-center">
        <span className="mr-5 hidden h-10 w-px bg-line sm:block" aria-hidden />
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-3 rounded-xl p-1 hover:bg-slate-50"
        >
          <Avatar name={nombre.replace(/^(Dr\.|Dra\.|Mtro\.|Mtra\.|Ing\.)\s*/i, "")} />
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-extrabold leading-tight text-ink">{nombre}</span>
            <span className="block text-[11px] text-slate-500">
              {teacher?.rol ?? "Docente"} · {carreraCorta}
            </span>
          </span>
          <ChevronDown size={16} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <div role="menu" className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-line bg-white p-1.5 shadow-modal">
            <Link
              role="menuitem"
              href="/perfil"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <User size={16} /> Mi perfil
            </Link>
            <LogoutButton
              onDone={() => setOpen(false)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut size={16} /> Cerrar sesión
            </LogoutButton>
          </div>
        )}
      </div>
    </header>
  );
}
