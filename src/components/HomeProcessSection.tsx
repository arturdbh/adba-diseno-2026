"use client";

import React from "react";
import { CheckCircle2, Clock, FileCheck2, Sparkles } from "lucide-react";
import { LiveText } from "@/context/SiteContentProvider";

/* ============================================================
   CÓMO TRABAJAMOS — REEMPLAZA "ELIGE A DÓNDE IR" EN PORTADA
   Evita repetir links ya presentes arriba y genera confianza
   inmediata en 3 pasos claros + garantías reales de taller.
   ============================================================ */

const STEPS = [
  {
    num: "01",
    title: "Envías tu idea o archivo",
    text: "Mándanos tu logotipo, medidas o el paquete que te interesa por WhatsApp. Si tu logo trae fondo blanco o necesita revisión, lo validamos sin costo.",
    accent: "#56b4e9",
    glow: "rgba(86, 180, 233, 0.42)",
  },
  {
    num: "02",
    title: "Producción directa en taller",
    text: "Con 50% de anticipo ingresamos tu orden en prensa Konica Minolta, DTF UV 3D, DTF Textil o desarrollo web directo en nuestra planta de Col. Obrera.",
    accent: "#e11d74",
    glow: "rgba(225, 29, 116, 0.42)",
  },
  {
    num: "03",
    title: "Entrega lista en 24–48h",
    text: "Recoges directamente en nuestro local en Col. Obrera, CDMX o coordinamos entrega con el 50% restante al recibir tu trabajo terminado.",
    accent: "#f7c624",
    glow: "rgba(247, 198, 36, 0.42)",
  },
];

const GUARANTEES = [
  {
    icon: Clock,
    label: "Entregas 24–48h hábiles",
    color: "#56b4e9",
  },
  {
    icon: FileCheck2,
    label: "Revisión de archivo sin costo",
    color: "#6bb34a",
  },
  {
    icon: CheckCircle2,
    label: "Taller propio en Col. Obrera, CDMX",
    color: "#f58220",
  },
  {
    icon: Sparkles,
    label: "50% anticipo · 50% al entregar",
    color: "#e11d74",
  },
];

export function HomeProcessSection() {
  return (
    <section id="proceso" className="relative scroll-mt-24 py-16 text-[#f5f5f7]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#f58220]">
            <LiveText
              id="home.process.eyebrow"
              fallback="Así de simple trabajamos"
              label="Proceso · Etiqueta"
            />
          </p>
          <h2 className="font-display mt-1 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            <LiveText
              id="home.process.title"
              fallback="De tu idea al producto terminado en 3 pasos."
              label="Proceso · Título"
            />
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.num}
              style={{ "--card-glow": step.glow } as React.CSSProperties}
              className="apple-glass rounded-[28px] p-6"
            >
              <span
                className="font-display text-3xl font-bold"
                style={{ color: step.accent }}
              >
                {step.num}
              </span>
              <h3 className="font-display mt-3 text-xl font-semibold text-white">
                <LiveText
                  id={`home.process.step.${step.num}.title`}
                  fallback={step.title}
                  label={`Paso ${step.num} · Título`}
                />
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                <LiveText
                  id={`home.process.step.${step.num}.text`}
                  fallback={step.text}
                  multiline
                  label={`Paso ${step.num} · Descripción`}
                />
              </p>
            </div>
          ))}
        </div>

        {/* 4 Compact Guarantees Strip */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GUARANTEES.map(({ icon: Icon, label, color }) => (
            <div
              key={label}
              className="apple-glass flex items-center gap-3 rounded-2xl px-4 py-3.5 text-xs font-semibold text-white"
            >
              <Icon className="h-4 w-4 shrink-0" style={{ color }} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
