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
  "5 Paquetes Web + IVA",
  "Taller Propio Directo",
];

function MarqueePillRow({
  items,
  duration,
  direction = "left",
}: {
  items: string[];
  duration: number;
  direction?: "left" | "right";
}) {
  const doubled = [...items, ...items];
  return (
    <div
      className="marquee overflow-hidden select-none"
      style={{
        maskImage:
          "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
      }}
    >
      <div
        className="marquee-track items-center gap-3"
        data-direction={direction}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {doubled.map((item, idx) => {
          const isAccent = idx % 4 === 1;
          const isGhost = idx % 4 === 2;
          return (
            <span
              key={`${item}-${idx}`}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-5 py-2.5 text-xs font-semibold tracking-[-0.01em] sm:text-sm ${
                isAccent
                  ? "border-[#b026ff]/40 bg-[#0d0b14] text-[#f3eff2]"
                  : isGhost
                  ? "border-white/[0.09] bg-transparent text-[#a9a2aa]"
                  : "border-white/[0.09] bg-[#0d0b14] text-[#f3eff2]"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#b026ff]"
              />
              <span>{item}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function MarqueeTicker() {
  return (
    <div
      aria-label="Especialidades de ADBA Diseño"
      className="relative mt-8 space-y-3 py-2"
    >
      <MarqueePillRow items={PRIMARY_ITEMS} duration={36} direction="left" />
      <MarqueePillRow items={SECONDARY_ITEMS} duration={48} direction="right" />
    </div>
  );
}
