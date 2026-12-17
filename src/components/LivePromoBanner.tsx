"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";
import { useSiteContent } from "@/context/SiteContentProvider";

/* ============================================================
   LIVE PROMO BANNER (CINTILLO SUPERIOR EDITABLE DESDE /admin)
   - Se muestra automáticamente cuando está activo en world-state.
   - Si el administrador lo desactiva en /admin, se oculta limpio.
   ============================================================ */

export function LivePromoBanner() {
  const { worldState } = useExperience();
  const { editMode, openInlineEditor, getText } = useSiteContent();
  const offer = worldState?.monthlyOffer;

  if (!offer || !offer.active || !offer.title?.trim()) {
    return null;
  }

  const title = getText("cintillo.title", offer.title);
  const subtitle = getText("cintillo.subtitle", offer.subtitle || "");
  const ctaText = getText("cintillo.cta", offer.ctaText || "Cotizar ahora");

  return (
    <div className="relative z-40 border-b border-white/15 bg-gradient-to-r from-[#0e1726] via-[#1c1030] to-[#231020] px-4 py-2 text-center text-xs text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
          <Sparkles className="h-3.5 w-3.5 text-[#f7c624]" />
          <span
            onClick={
              editMode
                ? () =>
                    openInlineEditor(
                      "cintillo.title",
                      offer.title,
                      false,
                      "Título del Cintillo"
                    )
                : undefined
            }
            className={
              editMode
                ? "cursor-pointer rounded border border-dashed border-[#56b4e9] px-1"
                : undefined
            }
          >
            {title}
          </span>
        </span>
        {subtitle ? (
          <span className="hidden text-white/75 sm:inline">· {subtitle}</span>
        ) : null}
        <a
          href={`https://wa.me/525583938608?text=${encodeURIComponent(
            `Hola ADBA ad, vi la promoción: ${title}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#25D366] px-3 py-0.5 text-[11px] font-bold text-white transition hover:brightness-110"
        >
          {ctaText}
        </a>
      </div>
    </div>
  );
}
