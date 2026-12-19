"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, MapPin, MessageCircle, X } from "lucide-react";
import {
  useEscape,
  useFocusTrap,
  useLockBodyScroll,
  usePointerFine,
} from "@/lib/editorial-hooks";
import { EASE } from "@/lib/editorial-motion";

export interface EditorialNavItem {
  href: string;
  label: string;
  tagline: string;
  preview: string;
  accent: string;
}

export const EDITORIAL_NAV_ITEMS: EditorialNavItem[] = [
  {
    href: "/",
    label: "Inicio",
    tagline: "Estudio Creativo · Col. Obrera, CDMX",
    preview: "/images/real-marca-hero.jpg",
    accent: "#56b4e9",
  },
  {
    href: "/estados/marca",
    label: "Diseño Gráfico",
    tagline: "Logotipos, Manual Pantone y Papelería",
    preview: "/images/rel-marca-1.jpg",
    accent: "#6bb34a",
  },
  {
    href: "/estados/web",
    label: "Páginas Web",
    tagline: "5 Paquetes Oficiales + IVA · 5 Demos en Vivo",
    preview: "/images/rel-web-1.jpg",
    accent: "#56b4e9",
  },
  {
    href: "/estados/impresion",
    label: "Impresión Digital",
    tagline: "Konica Minolta 33×48 hasta 33×120 cm",
    preview: "/images/rel-impresion-1.jpg",
    accent: "#f58220",
  },
  {
    href: "/estados/uv",
    label: "DTF UV 3D",
    tagline: "Termos, Tazas y Rígidos · Simulador en Vivo",
    preview: "/images/rel-uv-1.jpg",
    accent: "#e11d74",
  },
  {
    href: "/estados/textil",
    label: "DTF Textil",
    tagline: "Playeras, Gorras y Mandiles · Simulador en Vivo",
    preview: "/images/rel-textil-1.jpg",
    accent: "#e52521",
  },
  {
    href: "/estados/promocionales",
    label: "Promocionales",
    tagline: "Regalos Corporativos Personalizados",
    preview: "/images/rel-promos-1.jpg",
    accent: "#f7c624",
  },
  {
    href: "/estados/soporte",
    label: "Soporte PC",
    tagline: "Programas, Formateo, Virus, SSD y RAM",
    preview: "/images/rel-soporte-1.jpg",
    accent: "#56b4e9",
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
  const fine = usePointerFine();
  const panelRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<EditorialNavItem | null>(null);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const springX = useSpring(cursorX, { stiffness: 155, damping: 22, mass: 0.45 });
  const springY = useSpring(cursorY, { stiffness: 155, damping: 22, mass: 0.45 });

  useLockBodyScroll(open);
  useEscape(open, onClose);
  useFocusTrap(panelRef, open);

  const showPreview = fine && !reduce && hovered !== null;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal de navegación ADBA"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.35, ease: EASE } }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: EASE } }}
          onPointerMove={(e) => {
            if (!fine || reduce) return;
            cursorX.set(e.clientX);
            cursorY.set(e.clientY);
          }}
          className="fixed inset-0 z-[75] overflow-y-auto bg-[#03060f]/95 backdrop-blur-2xl"
        >
          {fine && !reduce ? (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none fixed left-0 top-0 z-10 -ml-[130px] -mt-[165px] hidden h-[330px] w-[260px] overflow-hidden rounded-[22px] border border-white/25 bg-black shadow-[0_30px_80px_rgba(0,0,0,0.85)] lg:block"
              style={{
                x: springX,
                y: springY,
                opacity: showPreview ? 1 : 0,
                transition: "opacity 220ms ease",
              }}
            >
              <AnimatePresence mode="wait">
                {hovered ? (
                  <motion.div
                    key={hovered.href}
                    initial={{ opacity: 0, scale: 1.12 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      transition: { duration: 0.45, ease: EASE },
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    className="relative h-full w-full"
                  >
                    <img
                      src={hovered.preview}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                    <div className="absolute inset-x-4 bottom-4">
                      <span
                        className="inline-block rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md"
                        style={{ color: hovered.accent }}
                      >
                        {hovered.label}
                      </span>
                      <p className="mt-1.5 text-xs font-medium text-white/90">
                        {hovered.tagline}
                      </p>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          ) : null}

          <div
            ref={panelRef}
            className="relative z-20 mx-auto flex min-h-dvh max-w-6xl flex-col justify-between px-5 py-6 sm:px-8 sm:py-8"
          >
            <div className="flex items-center justify-between border-b border-white/12 pb-5">
              <Link href="/" onClick={onClose} className="flex items-center gap-3">
                <img
                  src="/images/adba-logo.png"
                  alt="ADBA Diseño"
                  width={512}
                  height={198}
                  className="h-9 w-auto object-contain"
                />
              </Link>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white hover:text-black"
              >
                <span>Cerrar</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            <motion.ul
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: reduce ? 0 : 0.045,
                    delayChildren: 0.08,
                  },
                },
              }}
              initial="hidden"
              animate="show"
              className="my-8 divide-y divide-white/10"
            >
              {EDITORIAL_NAV_ITEMS.map((item, idx) => {
                const isActive = currentPath === item.href;
                return (
                  <motion.li
                    key={item.href}
                    variants={{
                      hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
                      show: {
                        opacity: 1,
                        y: 0,
                        transition: {
                          duration: reduce ? 0.2 : 0.65,
                          ease: EASE,
                        },
                      },
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => {
                        setHovered(null);
                        onClose();
                      }}
                      onPointerEnter={() => setHovered(item)}
                      onPointerLeave={() => setHovered(null)}
                      onFocus={() => setHovered(item)}
                      onBlur={() => setHovered(null)}
                      className="group flex items-center justify-between gap-4 py-3.5 transition sm:py-4"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-7">
                        <span
                          className="font-display text-xs font-semibold tracking-[0.14em] opacity-65 transition group-hover:opacity-100"
                          style={{ color: item.accent }}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <span className="relative inline-block overflow-hidden">
                          <span
                            className={`font-display block text-2xl font-semibold leading-[1.15] tracking-[-0.02em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full sm:text-4xl lg:text-5xl ${
                              isActive ? "adba-spectrum-text" : "text-white"
                            }`}
                          >
                            {item.label}
                          </span>
                          <span
                            aria-hidden="true"
                            className="font-display absolute inset-0 block translate-y-full text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-white/60 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 sm:text-4xl lg:text-5xl"
                          >
                            {item.label}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="hidden text-right text-xs text-white/55 transition group-hover:text-white/90 md:inline">
                          {item.tagline}
                        </span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/18 text-white/75 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:border-white group-hover:bg-white group-hover:text-black">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </motion.li>
                );
              })}
            </motion.ul>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-xs text-white/65">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#56b4e9]" />
                <span>José T. Cuellar 79A Local H · Col. Obrera, CDMX</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="mailto:arturdbh@gmail.com"
                  className="link-underline py-1 text-white/80 hover:text-white"
                >
                  arturdbh@gmail.com
                </a>
                <a
                  href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%20Quiero%20informaci%C3%B3n%20y%20cotizaci%C3%B3n."
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    onWhatsApp?.();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-[#042411] transition hover:brightness-110"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp 55 8393 8608</span>
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
