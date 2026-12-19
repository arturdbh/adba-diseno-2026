"use client";

import React from "react";
import { BouncingOrbsCanvas } from "@/components/BouncingOrbsCanvas";
import { ScrollProgressBar } from "@/components/editorial/ScrollProgressBar";
import { LivePromoBanner } from "@/components/LivePromoBanner";

/* ============================================================
   EXPERIENCE SHELL — NEGRO PROFUNDO (#000000) + ORBES OPTIMIZADOS
   Incluye ScrollProgressBar + Cintillo Promocional en vivo.
   ============================================================ */

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#000000] text-[#f5f5f7]">
      <ScrollProgressBar />
      <BouncingOrbsCanvas />
      <div className="relative z-10">
        <LivePromoBanner />
        {children}
      </div>
    </div>
  );
}
