"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Volume2, VolumeX } from "lucide-react";
import { EditorialMenuOverlay } from "@/components/editorial/EditorialMenuOverlay";
import { Magnetic } from "@/components/editorial/MagneticButton";
import { useExperience } from "@/context/ExperienceProvider";
import { useScrolled } from "@/lib/editorial-hooks";

/* ============================================================
   ARTSTOCK FLOATING PILL NAVBAR — ALTA LEGIBILIDAD OSCURA (95%+)
   - Cápsula flotante centrada con borde fino y fondo #0e0d10 sólido
     (sin transparencias que se pierdan sobre el contenido).
   - Acentos en #ea0053 / #ff2e63 + acceso directo WhatsApp y Menú.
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
  const scrolled = useScrolled(28);
  const { audioEnabled, toggleAudio, openAgentModal, trackWhatsappClick } =
    useExperience();
  const [menuOpen, setMenuOpen] = useState(false);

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
    <>
      <header className="sticky top-3 z-30 px-3 sm:px-6">
        <div
          style={{
            backgroundColor: scrolled
              ? "rgba(14, 13, 16, 0.98)"
              : "rgba(14, 13, 16, 0.94)",
          }}
          className={`mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full border px-4 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:h-[60px] sm:pl-5 sm:pr-2.5 ${
            scrolled
              ? "border-white/16 shadow-[0_18px_50px_rgba(0,0,0,0.9),0_0_0_1px_rgba(234,0,83,0.12)]"
              : "border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.72)]"
          }`}
        >
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <img
              src="/images/adba-logo.png"
              alt="ADBA ad"
              width={512}
              height={198}
              className="h-8 w-auto object-contain transition duration-300 group-hover:scale-[1.04] sm:h-9"
            />
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-4 xl:flex xl:gap-5"
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`link-underline relative inline-flex items-center gap-1.5 py-1 text-[13px] transition-colors ${
                    active
                      ? "font-semibold text-[#f3eff2]"
                      : "font-medium text-[#a9a2aa] hover:text-[#f3eff2]"
                  }`}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#ea0053] shadow-[0_0_8px_#ea0053]"
                    />
                  ) : null}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleAudio}
              aria-label={
                audioEnabled ? "Silenciar audio ambiental" : "Activar audio ambiental"
              }
              title={audioEnabled ? "Silenciar ambiente" : "Sonido ambiental"}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-[#a9a2aa] transition hover:bg-white/[0.08] hover:text-white sm:flex"
            >
              {audioEnabled ? (
                <Volume2 className="h-4 w-4 text-[#ff2e63]" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openAgentModal()}
              className="hidden h-9 items-center rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-xs font-medium text-[#f3eff2] transition hover:border-white/30 hover:bg-white/[0.08] md:inline-flex"
            >
              Precios IA
            </button>

            <Magnetic strength={0.14}>
              <a
                href={`https://wa.me/525583938608?text=${encodeURIComponent(
                  contextualWhatsApp.text
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackWhatsappClick}
                title="Atención inmediata por WhatsApp (55 8393 8608)"
                className="as-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{contextualWhatsApp.label}</span>
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-label="Abrir menú con vista previa de servicios"
              className="group inline-flex h-[38px] items-center gap-2 rounded-full border border-white/12 bg-[#19161c] px-3.5 text-xs font-semibold text-[#f3eff2] transition hover:border-[#ea0053]/60 hover:bg-[#231d26]"
            >
              <span className="hidden sm:inline">Menú</span>
              <span aria-hidden="true" className="flex w-4 flex-col items-end gap-1">
                <span className="block h-[1.5px] w-full bg-white transition-all duration-400 group-hover:w-1/2 group-hover:bg-[#ff2e63]" />
                <span className="block h-[1.5px] w-2/3 bg-white transition-all duration-400 group-hover:w-full" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <EditorialMenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        currentPath={pathname}
        onWhatsApp={trackWhatsappClick}
      />
    </>
  );
}
