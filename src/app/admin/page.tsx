import type { Metadata } from "next";
import { AdminAuthGate } from "@/components/AdminAuthGate";
import { AnalyticsManagerPanel } from "@/components/AnalyticsManagerPanel";
import { AssistantManagerPanel } from "@/components/AssistantManagerPanel";
import { ExperienceShell } from "@/components/ExperienceShell";
import { PriceManagerPanel } from "@/components/PriceManagerPanel";
import { SiteContentManagerPanel } from "@/components/SiteContentManagerPanel";

export const metadata: Metadata = {
  title: "ADBA Admin · Control Total en Vivo",
  description:
    "Panel protegido de administración total: Telemetría, Precios, Asesor IA, Cintillo y Textos en Vivo de ADBA Diseño.",
  robots: { index: false, follow: false },
};

export default function AdminControlCenterPage() {
  return (
    <ExperienceShell>
      <main>
        <AdminAuthGate>
          <AnalyticsManagerPanel />
          <PriceManagerPanel />
          <AssistantManagerPanel />
          <SiteContentManagerPanel />
        </AdminAuthGate>
      </main>
    </ExperienceShell>
  );
}
