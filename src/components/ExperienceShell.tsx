"use client";

import React from "react";
import { BouncingOrbsCanvas } from "@/components/BouncingOrbsCanvas";

/* ============================================================
   EXPERIENCE SHELL — NEGRO PROFUNDO (#000000) + ORBES OPTIMIZADOS
   Sin splash screen de 3s para carga instantánea y LCP óptimo.
   ============================================================ */

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#000000] text-[#f5f5f7]">
      <BouncingOrbsCanvas />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
