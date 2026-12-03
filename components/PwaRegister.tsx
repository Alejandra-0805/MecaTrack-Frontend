"use client";
import { useEffect } from "react";

/** Registra el service worker solo en producción (en desarrollo estorbaría con el hot reload). */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* Sin service worker la app sigue funcionando; solo pierde la instalación/caché. */
    });
  }, []);
  return null;
}
