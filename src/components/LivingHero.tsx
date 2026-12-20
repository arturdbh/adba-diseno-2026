"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronRight, MessageCircle } from "lucide-react";
import { ParallaxHeroBanner } from "@/components/ParallaxHeroBanner";
import { Magnetic } from "@/components/editorial/MagneticButton";
import { MarqueeTicker } from "@/components/editorial/MarqueeTicker";
import { MediaFrame } from "@/components/editorial/MediaFrame";
import { SplitText } from "@/components/editorial/SplitText";
import { useExperience } from "@/context/ExperienceProvider";
import { LiveText } from "@/context/SiteContentProvider";
import { EASE } from "@/lib/editorial-motion";

/* ============================================================
   PORTADA PRINCIPAL — HERO ORIGINAL + TARJETAS PROFESIONALES
   - Filtro interactivo por categoría con reflow animado (FLIP).
   - Tarjetas arquitectónicas limpias: sin íconos saturados encima
     de la foto, jerarquía tipográfica nítida y superficie oscura
     unificada con acento sutil en hover.
   ============================================================ */

type ServiceGroup = "Todos" | "Digital & Web" | "Impresión & DTF" | "Marca & Promos";

const SERVICE_FILTERS: ServiceGroup[] = [
  "Todos",
  "Digital & Web",
  "Impresión & DTF",
  "Marca & Promos",
];

const DIRECT_SERVICES: {
  id: string;
  index: string;
  title: string;
  short: string;
  badge: string;
  group: Exclude<ServiceGroup, "Todos">;
  href: string;
  image: string;
  wa: string;
  accentHex: string;
  glowRgba: string;
}[] = [
  {
    id: "marca",
    index: "01",
    title: "Diseño Gráfico",
    short: "Logotipos vectoriales, Manual Pantone, tarjetas mate/brillo, volantes y redes.",
    badge: "Identidad",
    group: "Marca & Promos",
    href: "/estados/marca",
    image: "/images/rel-marca-1.jpg",
    wa: "Hola ADBA ad [Diseño Gráfico] Quiero cotizar logotipo, identidad o papelería.",
    accentHex: "#6bb34a",
    glowRgba: "rgba(107, 179, 74, 0.35)",
  },
  {
    id: "web",
    index: "02",
    title: "Páginas Web",
    short: "5 paquetes oficiales desde $3,500 MXN + IVA con Dominio, Hosting 1er año y demos.",
    badge: "Web MX",
    group: "Digital & Web",
    href: "/estados/web",
    image: "/images/rel-web-1.jpg",
    wa: "Hola ADBA ad [Páginas Web] Quiero información sobre los 5 paquetes de páginas web.",
    accentHex: "#56b4e9",
    glowRgba: "rgba(86, 180, 233, 0.35)",
  },
  {
    id: "impresion",
    index: "03",
    title: "Impresión Digital",
    short: "Konica Minolta a todo color de 33×48 cm hasta 33×120 cm en couché y adhesivo.",
    badge: "33 a 120 cm",
    group: "Impresión & DTF",
    href: "/estados/impresion",
    image: "/images/rel-impresion-1.jpg",
    wa: "Hola ADBA ad [Impresión Digital] Quiero cotizar impresión Konica Minolta de 33 a 120 cm.",
    accentHex: "#f58220",
    glowRgba: "rgba(245, 130, 32, 0.35)",
  },
  {
    id: "uv",
    index: "04",
    title: "DTF UV",
    short: "Barniz brillante relieve 3D en termos, tazas, vasos, plumas y acrílico · Probador.",
    badge: "Relieve 3D",
    group: "Impresión & DTF",
    href: "/estados/uv",
    image: "/images/rel-uv-1.jpg",
    wa: "Hola ADBA ad [DTF UV] Quiero cotizar estampado DTF UV 3D en artículos rígidos.",
    accentHex: "#e11d74",
    glowRgba: "rgba(225, 29, 116, 0.35)",
  },
  {
    id: "textil",
    index: "05",
    title: "DTF Textil",
    short: "Playeras, gorras, mandiles, sudaderas y tote bags en colores · Probador en vivo.",
    badge: "Textil HD",
    group: "Impresión & DTF",
    href: "/estados/textil",
    image: "/images/rel-textil-1.jpg",
    wa: "Hola ADBA ad [DTF Textil] Quiero cotizar playeras, gorras, mandiles o metros DTF.",
    accentHex: "#e52521",
    glowRgba: "rgba(229, 37, 33, 0.35)",
  },
  {
    id: "promocionales",
    index: "06",
    title: "Promocionales",
    short: "Termos insulados, tazas cerámicas/mágicas, libretas curpiel, plumas y USBs.",
    badge: "Con tu logo",
    group: "Marca & Promos",
    href: "/estados/promocionales",
    image: "/images/rel-promos-1.jpg",
    wa: "Hola ADBA ad [Promocionales] Quiero cotizar artículos promocionales con mi logo.",
    accentHex: "#f7c624",
    glowRgba: "rgba(247, 198, 36, 0.35)",
  },
  {
    id: "soporte",
    index: "07",
    title: "Soporte PC",
    short: "Programas de diseño, arquitectura y oficina, formateo, virus, SSD y RAM.",
    badge: "Sistemas",
    group: "Digital & Web",
    href: "/estados/soporte",
    image: "/images/rel-soporte-1.jpg",
    wa: "Hola ADBA ad [Soporte PC] Necesito soporte técnico, programas o actualización SSD/RAM.",
    accentHex: "#38bdf8",
    glowRgba: "rgba(56, 189, 248, 0.35)",
  },
  {
    id: "asesor",
    index: "08",
    title: "Asesoría & Precios",
    short: "Consulta precios al instante, recibe diagnóstico o habla directo con nuestro taller.",
    badge: "24/7",
    group: "Digital & Web",
    href: "/estados/asesor",
    image: "/images/rel-web-3.jpg",
    wa: "Hola ADBA ad [Asesoría] Quiero orientación y precios para mi proyecto.",
    accentHex: "#a855f7",
    glowRgba: "rgba(168, 85, 247, 0.35)",
  },
];

export function LivingHero() {
  const { trackWhatsappClick } = useExperience();
  const reduce = useReducedMotion() ?? false;
  const [activeGroup, setActiveGroup] = useState<ServiceGroup>("Todos");

  const visibleServices = useMemo(
    () =>
      activeGroup === "Todos"
        ? DIRECT_SERVICES
        : DIRECT_SERVICES.filter((s) => s.group === activeGroup),
    [activeGroup]
  );

  return (
    <section
      id="top"
      className="relative pb-14 pt-6 text-[#f5f5f7] lg:pb-20 lg:pt-8"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ORIGINAL IMPACTFUL SCROLL-PARALLAX CAPITAL HERO + MAGNETIC CTAS */}
        <ParallaxHeroBanner
          image="/images/real-marca-hero.jpg"
          imageAlt="ADBA ad — Diseño, Impresión Digital Konica Minolta, DTF, Promocionales, Soporte PC y Web"
          showLogo
          accentHex="#56b4e9"
          glowRgba="rgba(124, 58, 237, 0.45)"
          title={
            <>
              <LiveText
                id="home.hero.title1"
                fallback="Tu marca, tus productos y tu web."
                label="Hero Principal · Primera línea"
              />{" "}
              <LiveText
                id="home.hero.title2"
                fallback="Todo en un lugar."
                className="adba-spectrum-text"
                label="Hero Principal · Frase resaltada"
              />
            </>
          }
          subtitle={
            <LiveText
              id="home.hero.subtitle"
              fallback="Diseño Gráfico, Impresión Digital Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales, Soporte PC y Páginas Web MX."
              multiline
              label="Hero Principal · Subtítulo"
            />
          }
          actions={
            <>
              <Magnetic strength={0.18}>
                <a
                  href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%20%5BConsulta%20General%5D%20Quiero%20cotizar%20un%20proyecto%20para%20mi%20negocio."
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsappClick}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-bold text-[#042411] shadow-[0_12px_30px_-6px_rgba(37,211,102,0.6)] transition hover:brightness-110 sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Atención por WhatsApp</span>
                </a>
              </Magnetic>

              <Magnetic strength={0.18}>
                <a
                  href="#servicios-directos"
                  className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs font-semibold text-white backdrop-blur-xl transition-colors duration-500 hover:border-white hover:text-black sm:text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-bottom scale-y-0 bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
                  />
                  <span className="relative z-10">Ver servicios</span>
                  <ChevronRight className="relative z-10 h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5" />
                </a>
              </Magnetic>
            </>
          }
        />

        {/* INFINITE SERVICE MARQUEE TICKER */}
        <MarqueeTicker />

        {/* STUDIO SERVICE SHOWCASE WITH INTERACTIVE FLIP CATEGORY FILTER */}
        <div
          id="servicios-directos"
          className="mt-14 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#56b4e9]">
              <LiveText
                id="home.services.eyebrow"
                fallback="Directo a lo que necesitas"
                label="Sección Servicios · Etiqueta superior"
              />
            </p>
            <div className="mt-1.5">
              <SplitText
                as="h2"
                by="word"
                each={0.045}
                text="¿Qué necesitas hoy?"
                className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
              />
            </div>
          </div>

          {/* Clean Pill Filter Row (ProGravity FLIP reflow) */}
          <div
            role="group"
            aria-label="Filtrar servicios por categoría"
            className="flex flex-wrap items-center gap-1.5"
          >
            {SERVICE_FILTERS.map((group) => {
              const active = activeGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveGroup(group)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? "border-white bg-white font-semibold text-black shadow-[0_6px_20px_rgba(255,255,255,0.2)]"
                      : "border-white/14 bg-[#0a0b10]/85 text-white/70 hover:border-white/30 hover:text-white"
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {visibleServices.length} servicios visibles en {activeGroup}.
        </p>

        {/* ARCHITECTURAL CLEAN SERVICE CARDS */}
        <motion.div
          layout={!reduce}
          className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleServices.map((svc) => {
              const originalIdx = DIRECT_SERVICES.findIndex((s) => s.id === svc.id);
              return (
                <motion.article
                  key={svc.id}
                  layout={!reduce}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: reduce ? 0.18 : 0.55, ease: EASE },
                  }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: -12,
                          scale: 0.97,
                          transition: { duration: 0.25, ease: EASE },
                        }
                  }
                  style={
                    {
                      "--card-glow": svc.glowRgba,
                    } as React.CSSProperties
                  }
                  className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white/[0.11] bg-[#090b10]/95 shadow-[0_20px_48px_-24px_rgba(0,0,0,0.95)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-white/28 hover:shadow-[0_24px_60px_-18px_var(--card-glow)]"
                >
                  {/* Subtle Top Accent Hairline on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${svc.accentHex}, transparent)`,
                    }}
                  />

                  {/* Clean Edge-to-Edge Studio Photography (Zero Clutter) */}
                  <Link href={svc.href} className="block overflow-hidden">
                    <MediaFrame
                      src={svc.image}
                      alt={svc.title}
                      ratio="16 / 10"
                      parallax={6}
                      tint="linear-gradient(180deg, rgba(0,0,0,0.08), rgba(0,0,0,0.32))"
                    >
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090b10] via-transparent to-black/25" />

                      {/* Minimal Editorial Index + Micro Tag */}
                      <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[10px] font-medium tracking-[0.06em] text-white/85 backdrop-blur-md">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: svc.accentHex }}
                        />
                        <span>{svc.badge}</span>
                      </span>

                      <span
                        aria-hidden="true"
                        className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white opacity-0 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:opacity-100"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </MediaFrame>
                  </Link>

                  {/* Clean Unified Dark Body with Clear Hierarchy */}
                  <div className="flex flex-1 flex-col justify-between p-5 pt-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <Link href={svc.href} className="group/title">
                          <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white transition-colors group-hover/title:text-[#56b4e9]">
                            <LiveText
                              id={`home.card.${originalIdx}.title`}
                              fallback={svc.title}
                              label={`Tarjeta ${svc.title} · Título`}
                            />
                          </h3>
                        </Link>
                        <span className="text-[11px] font-medium text-white/30">
                          {svc.index}
                        </span>
                      </div>

                      <p className="mt-2 text-[12.5px] leading-[1.55] text-white/62">
                        <LiveText
                          id={`home.card.${originalIdx}.short`}
                          fallback={svc.short}
                          multiline
                          label={`Tarjeta ${svc.title} · Descripción`}
                        />
                      </p>
                    </div>

                    {/* Refined Action Footer */}
                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                      <Link
                        href={svc.href}
                        className="group/link inline-flex items-center gap-1.5 text-xs font-semibold text-white/85 transition-colors hover:text-white"
                      >
                        <span>Explorar</span>
                        <ArrowRight className="h-3.5 w-3.5 text-white/50 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:translate-x-1 group-hover/link:text-white" />
                      </Link>

                      <a
                        href={`https://wa.me/525583938608?text=${encodeURIComponent(
                          svc.wa
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={trackWhatsappClick}
                        className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/80 transition-all duration-300 hover:border-[#25D366] hover:bg-[#25D366] hover:font-semibold hover:text-[#042411]"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Cotizar</span>
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
