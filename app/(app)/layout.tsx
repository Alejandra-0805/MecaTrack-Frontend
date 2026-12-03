import { ReactNode } from "react";
import AppSidebar from "@/components/AppSidebar";
import Topbar from "@/components/Topbar";
import RequireSession from "@/components/RequireSession";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <RequireSession>
      <div className="min-h-screen bg-surface">
        <AppSidebar />
        {/* El sidebar es fijo (md+): el contenido se desplaza con un margen igual a su ancho. */}
        <div className="flex min-h-screen min-w-0 flex-col md:pl-64 print:pl-0">
          <Topbar />
          <main className="flex-1 px-4 pb-28 pt-6 sm:px-8 md:pb-10 md:pt-8">
            <div className="mx-auto w-full max-w-[1240px]">{children}</div>
          </main>
        </div>
      </div>
    </RequireSession>
  );
}
