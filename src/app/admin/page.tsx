import type { Metadata } from "next";
import { AdminAuthGate } from "@/components/AdminAuthGate";
import { ControlCenter } from "@/components/ControlCenter";
import { ExperienceShell } from "@/components/ExperienceShell";
import { PriceManagerPanel } from "@/components/PriceManagerPanel";

export const metadata: Metadata = {
  title: "ADBA Admin · Precios del Asesor",
  description:
    "Panel protegido de administración y precios en vivo de ADBA ad en Col. Obrera, CDMX.",
  robots: { index: false, follow: false },
};

export default function AdminControlCenterPage() {
  return (
    <ExperienceShell>
      <AdminAuthGate>
        <PriceManagerPanel />
        <ControlCenter />
      </AdminAuthGate>
    </ExperienceShell>
  );
}
