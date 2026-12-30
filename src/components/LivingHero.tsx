"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { ArtStockDeckHero } from "@/components/ArtStockDeckHero";
import { MarqueeTicker } from "@/components/editorial/MarqueeTicker";
import { MediaFrame } from "@/components/editorial/MediaFrame";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";
import { SplitText } from "@/components/editorial/SplitText";
import { useExperience } from "@/context/ExperienceProvider";
import { LiveText } from "@/context/SiteContentProvider";
import { EASE } from "@/lib/editorial-motion";

/* ============================================================
   PORTADA PRINCIPAL — ARTSTOCK DECK HERO + TARJETAS REACTIVAS
   - Hero interactivo de 5 cartas coleccionables 3D en abanico.
   - Cinta infinita de cápsulas oscuras estilo ArtStock.
   - Tarjetas de servicios con borde luminoso reactivo al puntero
     (--lx / --ly) y filtro FLIP por categoría.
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
}[] = [
  {
    id: "marca",
    index: "01",
    title: "Diseño Gráfico",
    short: "Logotipos vectoriales, Manual Pantone, tarjetas mate/brillo, volantes y redes.",
    badge: "Identidad",
    group: "Marca & Promos",
    href: "/estados/marca",
    image: "/images/svc3d-marca-1.jpg?v=3",
    wa: "Hola ADBA ad [Diseño Gráfico] Quiero cotizar logotipo, identidad o papelería.",
    accentHex: "#c2306f",
  },
  {
    id: "web",
    index: "02",
    title: "Páginas Web",
    short: "5 paquetes oficiales desde $3,500 MXN + IVA con Dominio, Hosting 1er año y demos.",
    badge: "Web MX",
    group: "Digital & Web",
    href: "/estados/web",
    image: "/images/svc3d-web-1.jpg?v=3",
    wa: "Hola ADBA ad [Páginas Web] Quiero información sobre los 5 paquetes de páginas web.",
    accentHex: "#38bdf8",
  },
  {
    id: "impresion",
    index: "03",
    title: "Impresión Digital",
    short: "Konica Minolta a todo color de 33×48 cm hasta 33×120 cm en couché y adhesivo.",
    badge: "33 a 120 cm",
    group: "Impresión & DTF",
    href: "/estados/impresion",
    image: "/images/svc3d-impresion-1.jpg?v=3",
    wa: "Hola ADBA ad [Impresión Digital] Quiero cotizar impresión Konica Minolta de 33 a 120 cm.",
    accentHex: "#7dd3fc",
  },
  {
    id: "uv",
    index: "04",
    title: "DTF UV",
    short: "Barniz brillante relieve 3D en termos, tazas, vasos, plumas y acrílico · Probador.",
    badge: "Relieve 3D",
    group: "Impresión & DTF",
    href: "/estados/uv",
    image: "/images/svc3d-uv-1.jpg?v=3",
    wa: "Hola ADBA ad [DTF UV] Quiero cotizar estampado DTF UV 3D en artículos rígidos.",
    accentHex: "#d64fd0",
  },
  {
    id: "textil",
    index: "05",
    title: "DTF Textil",
    short: "Playeras, gorras, mandiles, sudaderas y tote bags en colores · Probador en vivo.",
    badge: "Textil HD",
    group: "Impresión & DTF",
    href: "/estados/textil",
    image: "/images/svc3d-textil-1.jpg?v=3",
    wa: "Hola ADBA ad [DTF Textil] Quiero cotizar playeras, gorras, mandiles o metros DTF.",
    accentHex: "#bae6fd",
  },
  {
    id: "promocionales",
    index: "06",
    title: "Promocionales",
    short: "Termos insulados, tazas cerámicas/mágicas, libretas curpiel, plumas y USBs.",
    badge: "Con tu logo",
    group: "Marca & Promos",
    href: "/estados/promocionales",
    image: "/images/svc3d-promos-1.jpg?v=3",
    wa: "Hola ADBA ad [Promocionales] Quiero cotizar artículos promocionales con mi logo.",
    accentHex: "#7dd3fc",
  },
  {
    id: "soporte",
    index: "07",
    title: "Soporte PC",
    short: "Programas de diseño, arquitectura y oficina, formateo, virus, SSD y RAM.",
    badge: "Sistemas",
    group: "Digital & Web",
    href: "/estados/soporte",
    image: "/images/svc3d-soporte-1.jpg?v=3",
    wa: "Hola ADBA ad [Soporte PC] Necesito soporte técnico, programas o actualización SSD/RAM.",
    accentHex: "#e25a6e",
  },
  {
    id: "asesor",
    index: "08",
    title: "Asesoría & Precios",
    short: "Consulta precios al instante, recibe diagnóstico o habla directo con nuestro taller.",
    badge: "24/7",
    group: "Digital & Web",
    href: "/estados/asesor",
    image: "/images/svc3d-asesor-1.jpg?v=3",
    wa: "Hola ADBA ad [Asesoría] Quiero orientación y precios para mi proyecto.",
    accentHex: "#bae6fd",
  },
];

function handleSpotlightMove(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch") return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--lx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--ly", `${e.clientY - rect.top}px`);
}

function handleSpotlightLeave(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty("--lx", "-400px");
  el.style.setProperty("--ly", "-400px");
}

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
      className="relative pb-14 pt-5 text-[#f4f8fd] lg:pb-20 lg:pt-6"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ARTSTOCK 5-CARD COLLECTIBLE 3D FAN DECK HERO */}
        <ArtStockDeckHero />

        {/* ARTSTOCK PILL MARQUEE TICKER */}
        <MarqueeTicker />

        {/* SERVICES HEADER + FLIP CATEGORY FILTER */}
        <div
          id="servicios-directos"
          className="mt-16 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <p className="as-kicker">
              <LiveText
                id="home.services.eyebrow"
                fallback="Directo a lo que necesitas"
                label="Sección Servicios · Etiqueta superior"
              />
            </p>
            <div className="mt-2.5">
              <SplitText
                as="h2"
                by="word"
                each={0.045}
                text="¿Qué necesitas hoy?"
                className="font-display text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#f4f8fd] sm:text-3xl lg:text-[2.35rem]"
              />
            </div>
          </div>

          {/* ArtStock Pill Filter Row */}
          <div
            role="group"
            aria-label="Filtrar servicios por categoría"
            className="flex flex-wrap items-center gap-2"
          >
            {SERVICE_FILTERS.map((group) => {
              const active = activeGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveGroup(group)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    active
                      ? "border-[#7dd3fc] bg-[#38bdf8]/20 text-[#f4f8fd] shadow-[0_8px_22px_-8px_rgba(125,211,252,0.75)]"
                      : "border-white/[0.1] bg-[#111a27] text-[#9aa9bc] hover:border-white/25 hover:text-[#f4f8fd]"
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

        {/* SERVICE CARDS WITH CURSOR-TRACKING SPOTLIGHT BORDER */}
        <motion.div
          layout={!reduce}
          className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleServices.map((svc, idx) => {
              const originalIdx = DIRECT_SERVICES.findIndex((s) => s.id === svc.id);
              const drift = idx % 4 === 0 ? 18 : idx % 4 === 1 ? -12 : idx % 4 === 2 ? 14 : -16;
              return (
                <ParallaxCard key={svc.id} distance={drift} className="h-full">
                <motion.article
                  layout={!reduce}
                  onPointerMove={handleSpotlightMove}
                  onPointerLeave={handleSpotlightLeave}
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
                  className="as-spotlight-card as-vision-card group flex h-full flex-col rounded-[22px]"
                >
                  {/* Clean Studio Photography — Elevated Spatial Z-Plane */}
                  <Link href={svc.href} className="as-z-mid block overflow-hidden rounded-t-[21px]">
                    <MediaFrame
                      src={svc.image}
                      alt={svc.title}
                      ratio="16 / 10"
                      parallax={8}
                      tint="linear-gradient(180deg, rgba(9,8,11,0.06), rgba(14,14,20,0.32))"
                    >
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1522]/80 via-transparent to-black/25" />

                      <span className="font-mono-tech absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#0a1019]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#f4f8fd] backdrop-blur-md">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: svc.accentHex }}
                        />
                        <span>{svc.badge}</span>
                      </span>

                      <span
                        aria-hidden="true"
                        className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#38bdf8]/60 bg-[#f1f7ff] text-[#0a1019] opacity-0 shadow-lg transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:opacity-100"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </MediaFrame>
                  </Link>

                  {/* Clean Obsidian Body — Elevated Foreground Plane */}
                  <div className="as-z-front flex flex-1 flex-col justify-between p-5 pt-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.12em]"
                          style={{ color: svc.accentHex }}
                        >
                          {svc.index} / {svc.badge}
                        </span>
                      </div>

                      <Link href={svc.href} className="group/title mt-1.5 block">
                        <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[#f4f8fd] transition-colors group-hover/title:text-[#7dd3fc]">
                          <LiveText
                            id={`home.card.${originalIdx}.title`}
                            fallback={svc.title}
                            label={`Tarjeta ${svc.title} · Título`}
                          />
                        </h3>
                      </Link>

                      <p className="mt-2 text-[13px] leading-[1.55] text-[#9aa9bc]">
                        <LiveText
                          id={`home.card.${originalIdx}.short`}
                          fallback={svc.short}
                          multiline
                          label={`Tarjeta ${svc.title} · Descripción`}
                        />
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                      <Link
                        href={svc.href}
                        className="group/link inline-flex items-center gap-1.5 text-xs font-semibold text-[#7dd3fc] transition-colors hover:text-[#bae6fd]"
                      >
                        <span>Explorar</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
                      </Link>

                      <a
                        href={`https://wa.me/525583938608?text=${encodeURIComponent(
                          svc.wa
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={trackWhatsappClick}
                        className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-[#f4f8fd] transition-all duration-300 hover:border-[#38bdf8] hover:bg-[#f1f7ff] hover:text-[#0a1019]"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Cotizar</span>
                      </a>
                    </div>
                  </div>
                </motion.article>
                </ParallaxCard>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
