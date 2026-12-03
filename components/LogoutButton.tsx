"use client";
import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/components/providers/AppDataProvider";

/** Cierra la sesión (borra los datos locales) y vuelve al login. */
export default function LogoutButton({ className = "", children, onDone }: { className?: string; children: ReactNode; onDone?: () => void }) {
  const { logout } = useAppData();
  const router = useRouter();
  return (
    <button
      type="button"
      role="menuitem"
      className={className}
      onClick={() => {
        logout();
        onDone?.();
        router.push("/login");
      }}
    >
      {children}
    </button>
  );
}
