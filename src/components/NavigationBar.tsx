"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Volume2, VolumeX } from "lucide-react";
import { EditorialMenuOverlay } from "@/components/editorial/EditorialMenuOverlay";
import { Magnetic } from "@/components/editorial/MagneticButton";
import { useExperience } from "@/context/ExperienceProvider";
import { useScrolled } from "@/lib/editorial-hooks";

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
  const scrolled = useScrolled(32);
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
      <header
        style={{
          backgroundColor: scrolled
            ? "rgba(3, 3, 6, 0.97)"
            : "rgba(4, 4, 8, 0.92)",
        }}
        className={`apple-frosted sticky top-0 z-30 border-b transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? "border-white/18 shadow-[0_14px_40px_rgba(0,0,0,0.88)]"
            : "border-white/12"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <img
              src="/images/adba-logo.png"
              alt="ADBA ad"
              width={512}
              height={198}
              className="h-9 w-auto object-contain transition duration-300 group-hover:scale-[1.03] sm:h-10"
            />
          </Link>

          <nav className="hidden items-center gap-5 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`link-underline py-1 text-xs transition-colors ${
                    active
                      ? "font-semibold text-white"
                      : "font-medium text-white/80 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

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
              className="link-underline hidden rounded-full px-3 py-1.5 text-xs font-medium text-white/75 transition hover:text-white md:inline-flex"
            >
              Asesoría
            </button>

            <Magnetic strength={0.16}>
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
            </Magnetic>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-label="Abrir menú con vista previa de servicios"
              className="group inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 text-xs font-medium text-white transition hover:border-white/35 hover:bg-white/12"
            >
              <span className="hidden sm:inline">Menú</span>
              <span aria-hidden="true" className="flex w-4 flex-col items-end gap-1">
                <span className="block h-[1.5px] w-full bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-1/2" />
                <span className="block h-[1.5px] w-2/3 bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full" />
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
