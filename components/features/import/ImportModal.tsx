"use client";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";
import ImportWizard from "./ImportWizard";

export default function ImportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  return (
    <Modal open={open} onClose={onClose} title="Importar archivo de datos" description="Carga y valida calificaciones en tres pasos.">
      <ImportWizard
        onCancel={onClose}
        onImported={() => {
          onClose();
          router.push("/panel");
        }}
      />
    </Modal>
  );
}
