import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import PwaRegister from "@/components/PwaRegister";
import { AppDataProvider } from "@/components/providers/AppDataProvider";

export const metadata: Metadata = {
  title: "MecaTrack · Monitor académico",
  description:
    "Detecta riesgos a tiempo y da seguimiento a la permanencia académica de tus estudiantes.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "MecaTrack",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#C20008",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AppDataProvider>{children}</AppDataProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
