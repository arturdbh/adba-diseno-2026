"use client";

import React from "react";
import { ArtStockIntro } from "@/components/ArtStockIntro";
import { BouncingOrbsCanvas } from "@/components/BouncingOrbsCanvas";
import { CursorGlow } from "@/components/CursorGlow";
import { ScrollProgressBar } from "@/components/editorial/ScrollProgressBar";
import { LivePromoBanner } from "@/components/LivePromoBanner";

/* ============================================================
   EXPERIENCE SHELL — ARTSTOCK OBSIDIAN (#09080b) + 100% EFECTOS
   Incluye ArtStockIntro, CursorGlow reactivo, ScrollProgressBar,
   Orbes armonizados y Cintillo Promocional editable en vivo.
   ============================================================ */

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09080b] text-[#f3eff2]">
      <ArtStockIntro />
      <ScrollProgressBar />
      <BouncingOrbsCanvas />
      <CursorGlow />
      <div className="relative z-10">
        <LivePromoBanner />
        {children}
      </div>
    </div>
  );
}
