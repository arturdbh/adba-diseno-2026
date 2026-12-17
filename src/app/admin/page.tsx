import type { Metadata } from "next";
import { AdminAuthGate } from "@/components/AdminAuthGate";
import { ExperienceShell } from "@/components/ExperienceShell";
import { PriceManagerPanel } from "@/components/PriceManagerPanel";
import { SiteContentManagerPanel } from "@/components/SiteContentManagerPanel";

export const metadata: Metadata = {
  title: "ADBA Admin · Precios, Cintillo y Textos en Vivo",
  description:
    "Panel protegido de administración en vivo de ADBA Diseño en Col. Obrera, CDMX.",
  robots: { index: false, follow: false },
};

export default function AdminControlCenterPage() {
  return (
    <ExperienceShell>
      <AdminAuthGate>
        <PriceManagerPanel />
        <SiteContentManagerPanel />
      </AdminAuthGate>
    </ExperienceShell>
  );
}
