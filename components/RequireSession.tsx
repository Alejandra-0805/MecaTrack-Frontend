"use client";
import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/components/providers/AppDataProvider";
import { USE_MOCKS } from "@/lib/config";

export default function RequireSession({ children }: { children: ReactNode }) {
  const { ready, session } = useAppData();
  const router = useRouter();
  const blocked = !USE_MOCKS && ready && !session;

  useEffect(() => {
    if (blocked) router.replace("/login");
  }, [blocked, router]);

  if (!USE_MOCKS && (!ready || blocked)) {
    return <p role="status" className="py-24 text-center text-sm text-slate-500">Cargando…</p>;
  }
  return <>{children}</>;
}
