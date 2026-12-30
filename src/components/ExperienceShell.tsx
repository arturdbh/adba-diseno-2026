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
   milimetrada con cruces, pulsos espejo #38bdf8 y luz al cursor).
   ============================================================ */

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background:
          "radial-gradient(64% 52% at 80% 18%, rgba(56, 86, 124, 0.24), transparent 70%), radial-gradient(48% 42% at 14% 72%, rgba(28, 48, 76, 0.18), transparent 70%), #0a1019",
      }}
      className="relative min-h-screen overflow-x-clip text-[#f4f8fd]"
    >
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
