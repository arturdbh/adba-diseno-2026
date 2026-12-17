"use client";

import React from "react";
import { FaqMapScene } from "@/components/FaqMapScene";
import { HomeProcessSection } from "@/components/HomeProcessSection";
import { LivingHero } from "@/components/LivingHero";

/* ============================================================
   EXPERIENCE ASSEMBLER — PORTADA LIMPIA Y DIRECTA (SIN CÓDIGO MUERTO)
   1. Hero con parallax + 8 Cajas iguales de Servicios
   2. Cómo trabajamos en 3 pasos + Garantías de Taller
   3. Preguntas y Respuestas + Mapa Google 3D con "Cómo llegar"
   ============================================================ */

export function ExperienceAssembler() {
  return (
    <main>
      <LivingHero />
      <HomeProcessSection />
      <FaqMapScene />
    </main>
  );
}
