"use client";

import React from "react";
import { BouncingOrbsCanvas } from "@/components/BouncingOrbsCanvas";
import { LivePromoBanner } from "@/components/LivePromoBanner";

/* ============================================================
   EXPERIENCE SHELL — NEGRO PROFUNDO (#000000) + ORBES OPTIMIZADOS
   Incluye el Cintillo Promocional en vivo (controlado desde /admin).
   ============================================================ */

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#000000] text-[#f5f5f7]">
      <BouncingOrbsCanvas />
      <div className="relative z-10">
        <LivePromoBanner />
        {children}
      </div>
    </div>
  );
}
