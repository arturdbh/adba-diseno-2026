"use client";

import React, { useState } from "react";
import { MessageCircle, Sparkles, X } from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";
import { useSiteContent } from "@/context/SiteContentProvider";
import { trackAdbaEvent } from "@/lib/analytics-client";

/* ============================================================
   LIVE PROMO BANNER (CINTILLO CON 3 POSICIONES Y 3 FORMAS)
   Posiciones: "top" | "hero_inline" | "floating_bottom"
   Formas:     "banner" | "bug" | "card"
   Colores:    "spectrum" | "gold" | "cyan" | "magenta" | "emerald"
   ============================================================ */

type CintilloPosition = "top" | "hero_inline" | "floating_bottom";
type CintilloShape = "banner" | "bug" | "card";
type CintilloAccent = "spectrum" | "gold" | "cyan" | "magenta" | "emerald";

interface ExtendedOffer {
  active?: boolean;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  type?: string;
  position?: CintilloPosition;
  accent?: CintilloAccent;
}

const ACCENT_STYLES: Record<
  CintilloAccent,
  { bg: string; border: string; glow: string; iconColor: string }
> = {
  spectrum: {
    bg: "linear-gradient(120deg, rgba(13,11,20,0.98) 0%, rgba(36,10,58,0.98) 52%, rgba(6,34,48,0.98) 100%)",
    border: "rgba(176, 38, 255, 0.52)",
    glow: "rgba(176, 38, 255, 0.45)",
    iconColor: "#00e5ff",
  },
  gold: {
    bg: "linear-gradient(120deg, rgba(32,24,8,0.96) 0%, rgba(58,40,10,0.96) 100%)",
    border: "rgba(247, 198, 36, 0.5)",
    glow: "rgba(247, 198, 36, 0.42)",
    iconColor: "#f7c624",
  },
  cyan: {
    bg: "linear-gradient(120deg, rgba(8,24,38,0.96) 0%, rgba(12,38,62,0.96) 100%)",
    border: "rgba(86, 180, 233, 0.5)",
    glow: "rgba(86, 180, 233, 0.42)",
    iconColor: "#56b4e9",
  },
  magenta: {
    bg: "linear-gradient(120deg, rgba(38,10,28,0.96) 0%, rgba(62,12,42,0.96) 100%)",
    border: "rgba(225, 29, 116, 0.55)",
    glow: "rgba(225, 29, 116, 0.48)",
    iconColor: "#ff5ca8",
  },
  emerald: {
    bg: "linear-gradient(120deg, rgba(8,32,22,0.96) 0%, rgba(12,48,30,0.96) 100%)",
    border: "rgba(37, 211, 102, 0.5)",
    glow: "rgba(37, 211, 102, 0.4)",
    iconColor: "#25D366",
  },
};

export function LivePromoBanner() {
  const { worldState, trackWhatsappClick } = useExperience();
  const { getText } = useSiteContent();
  const [dismissed, setDismissed] = useState(false);

  const offer = worldState?.monthlyOffer as ExtendedOffer | undefined;
  if (!offer || !offer.active || !offer.title?.trim() || dismissed) {
    return null;
  }

  const title = getText("cintillo.title", offer.title);
  const subtitle = getText("cintillo.subtitle", offer.subtitle || "");
  const ctaText = getText("cintillo.cta", offer.ctaText || "Cotizar ahora");

  const handlePromoClick = () => {
    trackAdbaEvent("promo_click", title);
    trackWhatsappClick();
  };

  const position: CintilloPosition =
    offer.position === "floating_bottom" || offer.position === "hero_inline"
      ? offer.position
      : "top";

  const shape: CintilloShape =
    offer.type === "bug" || offer.type === "card" ? offer.type : "banner";

  const accentKey: CintilloAccent =
    offer.accent && offer.accent in ACCENT_STYLES ? offer.accent : "spectrum";
  const palette = ACCENT_STYLES[accentKey];

  const waHref = `https://wa.me/525583938608?text=${encodeURIComponent(
    `Hola ADBA ad, vi la promoción: ${title}`
  )}`;

  // 1. FLOATING BOTTOM POSITION (left side so it never overlaps Assistant on right)
  if (position === "floating_bottom") {
    return (
      <div className="fixed bottom-[86px] left-3 z-40 max-w-[calc(100vw-1.5rem)] md:bottom-5 md:left-4 md:max-w-sm">
        <div
          style={{
            background: palette.bg,
            borderColor: palette.border,
            boxShadow: `0 16px 42px -10px ${palette.glow}`,
          }}
          className={`relative border text-white backdrop-blur-2xl ${
            shape === "bug"
              ? "flex items-center gap-2.5 rounded-full px-4 py-2.5"
              : "rounded-[24px] p-4 pr-9"
          }`}
        >
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Cerrar promoción"
            className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          {shape === "bug" ? (
            <>
              <Sparkles
                className="h-4 w-4 shrink-0"
                style={{ color: palette.iconColor }}
              />
              <span className="truncate text-xs font-semibold">{title}</span>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mr-5 inline-flex min-h-[28px] shrink-0 items-center rounded-full bg-[#25D366] px-3 py-1 text-xs font-bold text-[#042411]"
              >
                {ctaText}
              </a>
            </>
          ) : (
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: palette.iconColor }}
                />
                <span>{title}</span>
              </p>
              {subtitle ? (
                <p className="mt-1 text-[11px] text-white/75">{subtitle}</p>
              ) : null}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-bold text-[#042411] transition hover:brightness-110"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{ctaText}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. HERO INLINE / CENTERED POSITION
  if (position === "hero_inline") {
    return (
      <div className="relative z-30 mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8">
        <div
          style={{
            background: palette.bg,
            borderColor: palette.border,
            boxShadow: `0 12px 34px -10px ${palette.glow}`,
          }}
          className={`mx-auto border text-white backdrop-blur-2xl ${
            shape === "bug"
              ? "inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full px-5 py-2"
              : shape === "card"
                ? "flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-6 py-4"
                : "flex flex-wrap items-center justify-center gap-3 rounded-2xl px-5 py-2.5"
          }`}
        >
          <div className="flex items-center gap-2 text-xs">
            <Sparkles
              className="h-4 w-4 shrink-0"
              style={{ color: palette.iconColor }}
            />
            <div>
              <span className="font-bold text-white">{title}</span>
              {subtitle && shape !== "bug" ? (
                <span className="ml-2 text-white/75">· {subtitle}</span>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[28px] items-center rounded-full bg-[#25D366] px-3.5 py-1 text-xs font-bold text-[#042411] transition hover:brightness-110"
            >
              {ctaText}
            </a>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Cerrar cintillo"
              className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. TOP BAR POSITION (default) — supports full banner, centered pill/bug, or slim card
  if (shape === "bug") {
    return (
      <div className="relative z-40 flex justify-center bg-black/90 px-3 py-2">
        <div
          style={{
            background: palette.bg,
            borderColor: palette.border,
            boxShadow: `0 8px 26px -8px ${palette.glow}`,
          }}
          className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border px-4 py-1.5 text-xs text-white"
        >
          <Sparkles
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: palette.iconColor }}
          />
          <span className="font-semibold">{title}</span>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handlePromoClick}
            className="inline-flex min-h-[28px] items-center rounded-full bg-gradient-to-r from-[#b026ff] via-[#00e5ff] to-[#ff6700] px-3.5 py-1 text-xs font-bold text-[#08060e] transition hover:opacity-90"
          >
            {ctaText}
          </a>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Cerrar cintillo"
            className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: palette.bg,
        borderColor: palette.border,
      }}
      className={`relative z-40 border-b px-4 text-center text-xs text-white ${
        shape === "card" ? "py-3" : "py-2"
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
          <Sparkles
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: palette.iconColor }}
          />
          <span>{title}</span>
        </span>
        {subtitle ? (
          <span className="hidden text-white/75 sm:inline">· {subtitle}</span>
        ) : null}
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handlePromoClick}
          className="inline-flex min-h-[28px] items-center rounded-full bg-gradient-to-r from-[#b026ff] via-[#00e5ff] to-[#ff6700] px-3.5 py-1 text-xs font-bold text-[#08060e] transition hover:opacity-90"
        >
          {ctaText}
        </a>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Cerrar cintillo"
          className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
