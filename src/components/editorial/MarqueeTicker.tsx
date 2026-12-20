"use client";

import React from "react";

const PRIMARY_ITEMS = [
  "Diseño Gráfico",
  "Páginas Web MX",
  "Konica Minolta 33–120 cm",
  "DTF UV Relieve 3D",
  "DTF Textil HD",
  "Promocionales con Logo",
  "Soporte PC CDMX",
];

const SECONDARY_ITEMS = [
  "Col. Obrera · CDMX",
  "Entregas 24–48h",
  "50% Anticipo · Factura CFDI",
  "Simuladores en Vivo",
  "5 Paquetes Web Oficiales",
  "Taller Propio Directo",
];

function MarqueeRow({
  items,
  separator,
  duration,
  direction = "left",
  className = "",
}: {
  items: string[];
  separator: string;
  duration: number;
  direction?: "left" | "right";
  className?: string;
}) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee overflow-hidden select-none">
      <div
        className={`marquee-track items-center gap-6 ${className}`}
        data-direction={direction}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex shrink-0 items-center gap-6 whitespace-nowrap"
          >
            <span>{item}</span>
            <span aria-hidden="true" className="text-[#56b4e9]/80">
              {separator}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function MarqueeTicker() {
  return (
    <div
      aria-label="Especialidades de ADBA Diseño"
      className="relative mt-8 overflow-hidden rounded-[22px] border border-white/15 bg-[#06060b]/92 py-4 shadow-[0_14px_38px_rgba(0,0,0,0.7)] backdrop-blur-xl"
    >
      <div className="space-y-2">
        <MarqueeRow
          items={PRIMARY_ITEMS}
          separator="✦"
          duration={38}
          direction="left"
          className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/90 sm:text-sm"
        />
        <MarqueeRow
          items={SECONDARY_ITEMS}
          separator="—"
          duration={52}
          direction="right"
          className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/45"
        />
      </div>
    </div>
  );
}
