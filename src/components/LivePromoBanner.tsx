"use client";

import React, { useState } from "react";
import { MessageCircle, Sparkles, X } from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";
import { useSiteContent } from "@/context/SiteContentProvider";
import { trackAdbaEvent } from "@/lib/analytics-client";

/* ============================================================
   LIVE PROMO BANNER (CINTILLO / CÁPSULA BUG / TARJETA)
   - Posiciones: "top" | "hero_inline" | "floating_bottom"
   - Formas:     "banner" | "bug" | "card"
   - Colores:    5 presets + "custom" con selector libre de color
     de fondo/borde y color de botón (contraste automático).
   ============================================================ */

type CintilloPosition = "top" | "hero_inline" | "floating_bottom";
type CintilloShape = "banner" | "bug" | "card";
type CintilloAccent = "spectrum" | "gold" | "cyan" | "magenta" | "emerald" | "custom";

interface ExtendedOffer {
  active?: boolean;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  type?: string;
  position?: CintilloPosition;
  accent?: CintilloAccent;
  customBgColor?: string;
  customButtonColor?: string;
}

interface ResolvedPalette {
  bg: string;
  border: string;
  glow: string;
  iconColor: string;
  btnBg: string;
  btnText: string;
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function getContrastText(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 152 ? "#0a1019" : "#ffffff";
}

const PRESET_STYLES: Record<Exclude<CintilloAccent, "custom">, ResolvedPalette> = {
  spectrum: {
    bg: "rgba(18, 28, 42, 0.80)",
    border: "rgba(200, 224, 248, 0.18)",
    glow: "rgba(125, 211, 252, 0.18)",
    iconColor: "#7dd3fc",
    btnBg: "#f1f7ff",
    btnText: "#0a1019",
  },
  gold: {
    bg: "rgba(28, 22, 10, 0.84)",
    border: "rgba(247, 198, 36, 0.42)",
    glow: "rgba(247, 198, 36, 0.22)",
    iconColor: "#f7c624",
    btnBg: "#f7c624",
    btnText: "#0a1019",
  },
  cyan: {
    bg: "rgba(10, 24, 38, 0.84)",
    border: "rgba(56, 189, 248, 0.45)",
    glow: "rgba(56, 189, 248, 0.24)",
    iconColor: "#7dd3fc",
    btnBg: "#38bdf8",
    btnText: "#0a1019",
  },
  magenta: {
    bg: "rgba(32, 12, 26, 0.84)",
    border: "rgba(244, 63, 94, 0.45)",
    glow: "rgba(244, 63, 94, 0.24)",
    iconColor: "#fb7185",
    btnBg: "#f43f5e",
    btnText: "#ffffff",
  },
  emerald: {
    bg: "rgba(10, 28, 20, 0.84)",
    border: "rgba(37, 211, 102, 0.42)",
    glow: "rgba(37, 211, 102, 0.22)",
    iconColor: "#34d399",
    btnBg: "#25D366",
    btnText: "#042411",
  },
};

function resolvePalette(offer: ExtendedOffer): ResolvedPalette {
  const accent = offer.accent;
  if (accent === "custom") {
    const baseHex =
      offer.customBgColor && HEX_RE.test(offer.customBgColor)
        ? offer.customBgColor
        : "#1e3a5f";
    const btnHex =
      offer.customButtonColor && HEX_RE.test(offer.customButtonColor)
        ? offer.customButtonColor
        : "#f1f7ff";
    const [r, g, b] = hexToRgb(baseHex);
    return {
      bg: `rgba(${Math.round(r * 0.32)}, ${Math.round(g * 0.32)}, ${Math.round(b * 0.32)}, 0.86)`,
      border: `rgba(${r}, ${g}, ${b}, 0.55)`,
      glow: `rgba(${r}, ${g}, ${b}, 0.28)`,
      iconColor: baseHex,
      btnBg: btnHex,
      btnText: getContrastText(btnHex),
    };
  }
  if (accent && accent in PRESET_STYLES) {
    return PRESET_STYLES[accent];
  }
  return PRESET_STYLES.spectrum;
}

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

  const palette = resolvePalette(offer);

  const waHref = `https://wa.me/525583938608?text=${encodeURIComponent(
    `Hola ADBA ad, vi la promoción: ${title}`
  )}`;

  const ctaStyle: React.CSSProperties = {
    backgroundColor: palette.btnBg,
    color: palette.btnText,
  };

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
          className={`relative border text-white backdrop-blur-xl ${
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
                onClick={handlePromoClick}
                style={ctaStyle}
                className="mr-5 inline-flex min-h-[28px] shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold transition hover:brightness-110"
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
                onClick={handlePromoClick}
                style={ctaStyle}
                className="mt-3 inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition hover:brightness-110"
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
          className={`mx-auto border text-white backdrop-blur-xl ${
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
              onClick={handlePromoClick}
              style={ctaStyle}
              className="inline-flex min-h-[28px] items-center rounded-full px-3.5 py-1 text-xs font-bold transition hover:brightness-110"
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
      <div className="relative z-40 flex justify-center bg-[#0a1019]/85 px-3 py-2 backdrop-blur-md">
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
            style={ctaStyle}
            className="inline-flex min-h-[28px] items-center rounded-full px-3.5 py-1 text-xs font-bold transition hover:brightness-110"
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
      className={`relative z-40 border-b px-4 text-center text-xs text-white backdrop-blur-xl ${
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
          style={ctaStyle}
          className="inline-flex min-h-[28px] items-center rounded-full px-3.5 py-1 text-xs font-bold transition hover:brightness-110"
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
