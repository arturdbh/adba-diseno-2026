"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Clock, FileCheck2, Sparkles } from "lucide-react";
import { ScrollIlluminateText } from "@/components/ScrollIlluminateText";
import { FloatingStudioArtifact } from "@/components/editorial/FloatingStudioArtifact";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";
import { SplitText } from "@/components/editorial/SplitText";
import { LiveText } from "@/context/SiteContentProvider";
import { riseIn, stagger } from "@/lib/editorial-motion";

/* ============================================================
   MANIFIESTO SCROLL + CÓMO TRABAJAMOS EN 3 PASOS (ESTILO ARTSTOCK)
   - Frase de valor que se ilumina palabra por palabra al bajar.
   - 3 pasos con numeración gigante contorneada (01, 02, 03) y
     borde superior animado en magenta #38bdf8.
   - Mantiene 100% los IDs de LiveText editables desde /admin.
   ============================================================ */

const STEPS = [
  {
    num: "01",
    title: "Envías tu idea o archivo",
    text: "Mándanos tu logotipo, medidas o el paquete que te interesa por WhatsApp. Si tu logo trae fondo blanco o necesita revisión, lo validamos sin costo.",
  },
  {
    num: "02",
    title: "Producción directa en taller",
    text: "Con 50% de anticipo ingresamos tu orden en prensa Konica Minolta, DTF UV 3D, DTF Textil o desarrollo web directo en nuestra planta de Col. Obrera.",
  },
  {
    num: "03",
    title: "Entrega lista en 24 horas hábiles",
    text: "Recoges directamente en nuestro local en Col. Obrera, CDMX o coordinamos entrega con el 50% restante al recibir tu trabajo terminado.",
  },
];

const GUARANTEES = [
  {
    icon: Clock,
    label: "Entregas 24 horas hábiles",
  },
  {
    icon: FileCheck2,
    label: "Revisión de archivo sin costo",
  },
  {
    icon: CheckCircle2,
    label: "Taller propio en Col. Obrera, CDMX",
  },
  {
    icon: Sparkles,
    label: "50% anticipo · 50% al entregar",
  },
];

function handleStepMove(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch") return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--lx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--ly", `${e.clientY - rect.top}px`);
}

function handleStepLeave(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty("--lx", "-400px");
  el.style.setProperty("--ly", "-400px");
}

export function HomeProcessSection() {
  const reduce = useReducedMotion() ?? false;

  return (
    <section
      id="proceso"
      className="relative border-t border-white/[0.08] py-20 text-[#f4f8fd]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ARTSTOCK SCROLL-ILLUMINATING EDITORIAL STATEMENT */}
        <ScrollIlluminateText
          kicker="Por qué ADBA Diseño"
          segments={[
            {
              text: "Tu negocio no necesita cinco proveedores distintos. Aquí",
            },
            {
              text: "diseñas tu marca, imprimes en prensa profesional,",
              accent: true,
            },
            {
              text: "personalizas tus productos en DTF UV o Textil y lanzas tu",
            },
            {
              text: "página web en un solo taller.",
              accent: true,
            },
          ]}
        />

        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="as-kicker">
              <LiveText
                id="home.process.eyebrow"
                fallback="Así de simple trabajamos"
                label="Proceso · Etiqueta"
              />
            </p>
            <div className="mt-2.5">
              <SplitText
                as="h2"
                by="word"
                each={0.045}
                text="De tu idea al producto terminado en 3 pasos."
                className="font-display text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#f4f8fd] sm:text-3xl lg:text-[2.35rem]"
              />
            </div>
          </div>

          {/* Photorealistic 3D Studio Render — DTF UV Matte-Obsidian Tumbler */}
          <FloatingStudioArtifact
            src="/images/prod3d-termo-uv.webp"
            alt="Termo negro mate con emblema DTF UV relieve 3D producido en ADBA Diseño"
            width={640}
            height={763}
            label="DTF UV · Relieve 3D Real"
            className="mx-auto w-36 shrink-0 sm:w-44 md:mx-0 md:w-48"
            travel={18}
          />
        </div>

        <motion.div
          variants={stagger(reduce, 0.09, 0.05)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
          className="mt-10 grid gap-5 md:grid-cols-3"
        >
          {STEPS.map((step, idx) => (
            <ParallaxCard
              key={step.num}
              distance={idx === 1 ? -16 : 18}
              className="h-full"
            >
            <motion.div
              variants={riseIn(reduce, 24, 0.8)}
              onPointerMove={handleStepMove}
              onPointerLeave={handleStepLeave}
              className="as-spotlight-card as-vision-card relative h-full rounded-[22px] p-7"
            >
              {/* Solid subtle accent top hairline */}
              <div
                aria-hidden="true"
                className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#38bdf8]/50"
              />

              <span className="as-step-num as-z-mid block">{step.num}</span>
              <h3 className="font-display as-z-front mt-4 text-xl font-bold tracking-[-0.02em] text-[#f4f8fd]">
                <LiveText
                  id={`home.process.step.${step.num}.title`}
                  fallback={step.title}
                  label={`Paso ${step.num} · Título`}
                />
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9aa9bc]">
                <LiveText
                  id={`home.process.step.${step.num}.text`}
                  fallback={step.text}
                  multiline
                  label={`Paso ${step.num} · Descripción`}
                />
              </p>
            </motion.div>
            </ParallaxCard>
          ))}
        </motion.div>

        <motion.div
          variants={stagger(reduce, 0.06, 0.05)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-8% 0px -8% 0px" }}
          className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GUARANTEES.map(({ icon: Icon, label }, idx) => (
            <ParallaxCard
              key={label}
              distance={idx % 2 === 0 ? 12 : -10}
              className="h-full"
            >
            <motion.div
              variants={riseIn(reduce, 18, 0.7)}
              className="apple-glass flex h-full items-center gap-3 rounded-2xl px-4 py-3.5 text-xs font-semibold text-[#f4f8fd]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#38bdf8]/30 bg-[#38bdf8]/12 text-[#7dd3fc]">
                <Icon className="h-4 w-4" />
              </span>
              <span>{label}</span>
            </motion.div>
            </ParallaxCard>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
