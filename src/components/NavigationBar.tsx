"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  MessageCircle,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";

/* ============================================================
   NAVIGATION BAR — APPLE DARK GLASSMORPHISM + REAL ADBA LOGO
   - Sin botón "Explorar".
   - Navegación directa a los 7 servicios reales + Inicio + Asesor.
   - WhatsApp estructurado listo para Agente IA de WhatsApp + escalación humana.
   ============================================================ */

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/estados/marca", label: "Diseño" },
  { href: "/estados/web", label: "Web" },
  { href: "/estados/impresion", label: "Impresión" },
  { href: "/estados/uv", label: "DTF UV" },
  { href: "/estados/textil", label: "DTF Textil" },
  { href: "/estados/promocionales", label: "Promos" },
  { href: "/estados/soporte", label: "Soporte PC" },
];

export function NavigationBar() {
  const pathname = usePathname();
  const { audioEnabled, toggleAudio, openAgentModal, trackWhatsappClick } =
    useExperience();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Structured opening prompt tailored to current page so the WhatsApp AI Agent
  // routes instantly and escalates complex quotes directly to Artur.
  const contextualWhatsApp = useMemo(() => {
    if (pathname?.startsWith("/estados/web")) {
      return {
        label: "WhatsApp Web",
        text: "Hola ADBA ad [Páginas Web] Quiero información sobre los paquetes de páginas web.",
      };
    }
    if (pathname?.startsWith("/estados/impresion")) {
      return {
        label: "WhatsApp Impresión",
        text: "Hola ADBA ad [Impresión Digital] Quiero cotizar impresión digital Konica Minolta (33 a 120 cm).",
      };
    }
    if (pathname?.startsWith("/estados/uv")) {
      return {
        label: "WhatsApp DTF UV",
        text: "Hola ADBA ad [DTF UV] Quiero cotizar estampado DTF UV en rígidos.",
      };
    }
    if (pathname?.startsWith("/estados/textil")) {
      return {
        label: "WhatsApp DTF Textil",
        text: "Hola ADBA ad [DTF Textil] Quiero cotizar playeras o metros de DTF Textil.",
      };
    }
    if (pathname?.startsWith("/estados/marca")) {
      return {
        label: "WhatsApp Diseño",
        text: "Hola ADBA ad [Diseño Gráfico] Quiero cotizar diseño de logotipo o papelería.",
      };
    }
    if (pathname?.startsWith("/estados/promocionales")) {
      return {
        label: "WhatsApp Promos",
        text: "Hola ADBA ad [Promocionales] Quiero cotizar artículos promocionales con mi logo.",
      };
    }
    if (pathname?.startsWith("/estados/soporte")) {
      return {
        label: "WhatsApp Soporte PC",
        text: "Hola ADBA ad [Soporte PC] Necesito soporte técnico, programas o actualización para mi PC.",
      };
    }
    return {
      label: "WhatsApp",
      text: "Hola ADBA ad [Consulta General] Quiero información sobre sus servicios.",
    };
  }, [pathname]);

  return (
    <header className="apple-frosted sticky top-0 z-30 border-b border-white/[0.09]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Real ADBA ad Logo */}
        <Link href="/" className="group flex items-center gap-3">
          <img
            src="/images/adba-logo.png"
            alt="ADBA ad"
            width={512}
            height={198}
            className="h-9 w-auto object-contain transition duration-300 group-hover:scale-[1.03] sm:h-10"
          />
        </Link>

        {/* Direct Centered Navigation */}
        <nav className="hidden items-center gap-5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs transition-colors ${
                  active
                    ? "font-semibold text-white"
                    : "font-normal text-white/65 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions (No "Explorar" button) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={
              audioEnabled ? "Silenciar audio ambiental" : "Activar audio ambiental"
            }
            title={audioEnabled ? "Silenciar ambiente" : "Sonido ambiental"}
            className="hidden h-8 w-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/[0.08] hover:text-white sm:flex"
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4 text-[#56b4e9]" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => openAgentModal()}
            className="hidden rounded-full px-3 py-1.5 text-xs font-medium text-white/75 transition hover:bg-white/[0.08] hover:text-white md:inline-flex"
          >
            Asesoría
          </button>

          <a
            href={`https://wa.me/525583938608?text=${encodeURIComponent(
              contextualWhatsApp.text
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackWhatsappClick}
            title="Atención inmediata con Agente WhatsApp ADBA (55 8393 8608)"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-bold text-[#042411] shadow-[0_8px_24px_-6px_rgba(37,211,102,0.55)] transition hover:brightness-110"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{contextualWhatsApp.label}</span>
          </a>

          {/* Mobile Hamburger Only */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Navegación móvil"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 bg-black/95 px-4 py-3 backdrop-blur-2xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-white text-black font-semibold"
                        : "bg-white/[0.06] text-white/80 hover:bg-white/12 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
