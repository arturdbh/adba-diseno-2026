"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  MessageCircle,
  X,
} from "lucide-react";
import {
  useEscape,
  useFocusTrap,
  useLockBodyScroll,
} from "@/lib/editorial-hooks";
import { EASE } from "@/lib/editorial-motion";

/* ============================================================
   STUDIO DIRECTORY OVERLAY — PANEL DIVIDIDO PROFESIONAL (SIN SCROLL)
   - Izquierda: cuadrícula compacta 2x4 con los 8 destinos (todo visible
     en una sola pantalla, sin cortes ni listas infinitas).
   - Derecha (desktop): visor fotográfico en vivo del servicio sobre el
     que pasa el cursor, con descripción y accesos directos.
   ============================================================ */

export interface EditorialNavItem {
  href: string;
  label: string;
  category: string;
  tagline: string;
  preview: string;
  accent: string;
  waText: string;
}

export const EDITORIAL_NAV_ITEMS: EditorialNavItem[] = [
  {
    href: "/",
    label: "Inicio",
    category: "Estudio",
    tagline: "Portada principal, proceso de trabajo y ubicación en Col. Obrera.",
    preview: "/images/real-marca-hero.jpg",
    accent: "#56b4e9",
    waText: "Hola ADBA ad Quiero información general sobre sus servicios.",
  },
  {
    href: "/estados/marca",
    label: "Diseño Gráfico",
    category: "Identidad",
    tagline: "Logotipos vectoriales, Manual Pantone, tarjetas mate/brillo y papelería.",
    preview: "/images/rel-marca-1.jpg",
    accent: "#6bb34a",
    waText: "Hola ADBA ad [Diseño Gráfico] Quiero cotizar logotipo o identidad visual.",
  },
  {
    href: "/estados/web",
    label: "Páginas Web",
    category: "Digital MX",
    tagline: "5 paquetes oficiales desde $3,500 MXN + IVA, 5 demos y mantenimiento.",
    preview: "/images/rel-web-1.jpg",
    accent: "#56b4e9",
    waText: "Hola ADBA ad [Páginas Web] Quiero información sobre los paquetes web.",
  },
  {
    href: "/estados/impresion",
    label: "Impresión Digital",
    category: "Konica Minolta",
    tagline: "Prensa láser a todo color desde 33×48 cm hasta 33×120 cm en couché.",
    preview: "/images/rel-impresion-1.jpg",
    accent: "#f58220",
    waText: "Hola ADBA ad [Impresión Digital] Quiero cotizar impresión Konica Minolta.",
  },
  {
    href: "/estados/uv",
    label: "DTF UV 3D",
    category: "Rígidos",
    tagline: "Barniz brillante en relieve 3D para termos, tazas, vidrio y acrílico.",
    preview: "/images/rel-uv-1.jpg",
    accent: "#e11d74",
    waText: "Hola ADBA ad [DTF UV] Quiero cotizar estampado DTF UV en rígidos.",
  },
  {
    href: "/estados/textil",
    label: "DTF Textil",
    category: "Ropa HD",
    tagline: "Estampado elástico en playeras, gorras, mandiles y metros lineales.",
    preview: "/images/rel-textil-1.jpg",
    accent: "#e52521",
    waText: "Hola ADBA ad [DTF Textil] Quiero cotizar playeras o metros DTF Textil.",
  },
  {
    href: "/estados/promocionales",
    label: "Promocionales",
    category: "Con tu logo",
    tagline: "Termos insulados, tazas cerámicas/mágicas, libretas curpiel y USBs.",
    preview: "/images/rel-promos-1.jpg",
    accent: "#f7c624",
    waText: "Hola ADBA ad [Promocionales] Quiero cotizar artículos promocionales.",
  },
  {
    href: "/estados/soporte",
    label: "Soporte PC",
    category: "Sistemas",
    tagline: "Programas de diseño y arquitectura, formateo limpio, SSD y RAM.",
    preview: "/images/rel-soporte-1.jpg",
    accent: "#38bdf8",
    waText: "Hola ADBA ad [Soporte PC] Necesito soporte o actualización para mi PC.",
  },
];

export function EditorialMenuOverlay({
  open,
  onClose,
  currentPath,
  onWhatsApp,
}: {
  open: boolean;
  onClose: () => void;
  currentPath: string | null;
  onWhatsApp?: () => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const panelRef = useRef<HTMLDivElement>(null);

  const initialActive =
    EDITORIAL_NAV_ITEMS.find((i) => i.href === currentPath) ??
    EDITORIAL_NAV_ITEMS[2];
  const [activeItem, setActiveItem] = useState<EditorialNavItem>(initialActive);

  useLockBodyScroll(open);
  useEscape(open, onClose);
  useFocusTrap(panelRef, open);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Directorio de servicios ADBA Diseño"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.25, ease: EASE } }}
          exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE } }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/82 p-3 backdrop-blur-2xl sm:p-6"
        >
          <motion.div
            ref={panelRef}
            onClick={(e) => e.stopPropagation()}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: reduce ? 0.15 : 0.38, ease: EASE },
            }}
            exit={
              reduce
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 12,
                    scale: 0.98,
                    transition: { duration: 0.2, ease: EASE },
                  }
            }
            className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[#090b10]/98 shadow-[0_32px_100px_rgba(0,0,0,0.92)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <img
                  src="/images/adba-logo.png"
                  alt="ADBA Diseño"
                  width={512}
                  height={198}
                  className="h-8 w-auto object-contain"
                />
                <span className="hidden h-4 w-px bg-white/15 sm:block" />
                <span className="hidden text-xs font-medium text-white/55 sm:inline">
                  Directorio de Servicios · CDMX
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar menú"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-white transition hover:border-white/35 hover:bg-white hover:text-black"
              >
                <span>Cerrar</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Body: Split 2x4 Grid (Left) + Live Preview Stage (Right) */}
            <div className="grid flex-1 overflow-y-auto lg:grid-cols-12">
              {/* Left 7 Cols: Compact 2x4 Architectural Cards (All 8 visible at once) */}
              <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2 sm:p-6 lg:col-span-7">
                {EDITORIAL_NAV_ITEMS.map((item, idx) => {
                  const isCurrent = currentPath === item.href;
                  const isSelected = activeItem.href === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      onMouseEnter={() => setActiveItem(item)}
                      onFocus={() => setActiveItem(item)}
                      className={`group relative flex flex-col justify-between rounded-2xl border p-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isSelected
                          ? "border-white/30 bg-white/[0.08]"
                          : "border-white/[0.08] bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.06]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: item.accent }}
                          />
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                            {String(idx + 1).padStart(2, "0")} · {item.category}
                          </span>
                        </div>

                        <ArrowUpRight className="h-3.5 w-3.5 text-white/35 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                      </div>

                      <div className="mt-3">
                        <p className="font-display text-base font-semibold tracking-tight text-white">
                          {item.label}
                          {isCurrent ? (
                            <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium text-[#56b4e9]">
                              Actual
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/55 group-hover:text-white/75">
                          {item.tagline}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Right 5 Cols (Desktop): Fixed Live Preview Panel */}
              <div className="hidden flex-col justify-between border-l border-white/10 bg-[#06070c] p-6 lg:col-span-5 lg:flex">
                <div className="flex flex-1 flex-col">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/12 bg-black">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeItem.preview}
                        src={activeItem.preview}
                        alt={activeItem.label}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          transition: { duration: 0.4, ease: EASE },
                        }}
                        exit={{ opacity: 0, transition: { duration: 0.18 } }}
                        className="h-full w-full object-cover"
                      />
                    </AnimatePresence>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span
                      className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md"
                      style={{ color: activeItem.accent }}
                    >
                      {activeItem.category}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-display text-xl font-semibold text-white">
                      {activeItem.label}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">
                      {activeItem.tagline}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                  <Link
                    href={activeItem.href}
                    onClick={onClose}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs font-bold text-black transition hover:bg-white/90"
                  >
                    <span>Ir a {activeItem.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <a
                    href={`https://wa.me/525583938608?text=${encodeURIComponent(
                      activeItem.waText
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      onWhatsApp?.();
                      onClose();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] py-2.5 text-xs font-semibold text-white transition hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#042411]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Cotizar {activeItem.label} por WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Compact Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#06070b] px-5 py-3 text-[11px] text-white/55 sm:px-7">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#56b4e9]" />
                José T. Cuellar 79A Local H · Col. Obrera, CDMX
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#f7c624]" />
                Lun a Sáb 09:00–19:00 · Entregas 24–48h
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
