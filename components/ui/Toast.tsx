"use client";
import { useCallback, useEffect, useState } from "react";
import { CircleAlert, Check, X } from "lucide-react";

export interface ToastMessage {
  text: string;
  tone: "success" | "error";
}

export function useToast(durationMs = 4500) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), durationMs);
    return () => clearTimeout(t);
  }, [toast, durationMs]);
  const show = useCallback((text: string, tone: ToastMessage["tone"] = "success") => setToast({ text, tone }), []);
  const hide = useCallback(() => setToast(null), []);
  return { toast, show, hide };
}

export default function Toast({ toast, onClose }: { toast: ToastMessage | null; onClose: () => void }) {
  if (!toast) return null;
  const ok = toast.tone === "success";
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 md:bottom-8">
      <div
        role="status"
        className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-xl px-4 py-3 text-[13px] font-semibold text-white shadow-modal ${
          ok ? "bg-slate-900" : "bg-bad"
        }`}
      >
        <span className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full ${ok ? "bg-ok" : "bg-white/25"}`}>
          {ok ? <Check size={11} strokeWidth={3} /> : <CircleAlert size={12} />}
        </span>
        <span className="flex-1">{toast.text}</span>
        <button type="button" onClick={onClose} aria-label="Cerrar aviso" className="text-white/70 hover:text-white">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
