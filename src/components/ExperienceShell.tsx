"use client";

import React from "react";
import { ArtStockCircuitCanvas } from "@/components/ArtStockCircuitCanvas";
import { ArtStockIntro } from "@/components/ArtStockIntro";
import { CursorGlow } from "@/components/CursorGlow";
import { ScrollProgressBar } from "@/components/editorial/ScrollProgressBar";
import { LivePromoBanner } from "@/components/LivePromoBanner";

/* ============================================================
   EXPERIENCE SHELL — ARTSTOCK OBSIDIAN + FONDO DE CIRCUITO VIVO
   Replica al 100% el fondo animado de artstock.shop (rejilla
   milimetrada con cruces, pulsos espejo #b026ff y luz al cursor).
   ============================================================ */

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#000000] text-[#f3eff2]">
      <ArtStockIntro />
      <ScrollProgressBar />
      <ArtStockCircuitCanvas />
      <CursorGlow />
      <div className="relative z-10">
        <LivePromoBanner />
        {children}
      </div>
    </div>
  );
}
