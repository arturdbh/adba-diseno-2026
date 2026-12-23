"use client";

import React from "react";
import { ArtStockIntro } from "@/components/ArtStockIntro";
import { BouncingOrbsCanvas } from "@/components/BouncingOrbsCanvas";
import { ScrollProgressBar } from "@/components/editorial/ScrollProgressBar";
import { LivePromoBanner } from "@/components/LivePromoBanner";

/* ============================================================
   EXPERIENCE SHELL — ARTSTOCK OBSIDIAN (#09080b) + ORBES SUTILES
   Incluye ArtStockIntro (1 vez por sesión), ScrollProgressBar y
   Cintillo Promocional editable en vivo.
   ============================================================ */

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09080b] text-[#f3eff2]">
      <ArtStockIntro />
      <ScrollProgressBar />
      <BouncingOrbsCanvas />
      <div className="relative z-10">
        <LivePromoBanner />
        {children}
      </div>
    </div>
  );
}
