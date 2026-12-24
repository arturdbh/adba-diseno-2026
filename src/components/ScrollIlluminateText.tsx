"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

/* ============================================================
   ARTSTOCK SCROLL-ILLUMINATING EDITORIAL STATEMENT ([data-iluminar])
   Cada palabra se enciende suavemente de blanco tenue a blanco nítido
   (o magenta #c864ff en frases clave) conforme el visitante baja.
   ============================================================ */

interface Segment {
  text: string;
  accent?: boolean;
}

function IlluminatedWord({
  word,
  accent,
  progress,
  start,
  end,
  reduce,
}: {
  word: string;
  accent?: boolean;
  progress: MotionValue<number>;
  start: number;
  end: number;
  reduce: boolean;
}) {
  const opacity = useTransform(progress, [start, end], [0.18, 1]);

  if (reduce) {
    return (
      <span className={accent ? "text-[#c864ff]" : "text-[#f3eff2]"}>
        {word}{" "}
      </span>
    );
  }

  return (
    <motion.span
      style={{ opacity }}
      className={`inline-block transition-colors ${
        accent ? "text-[#c864ff]" : "text-[#f3eff2]"
      }`}
    >
      {word}&nbsp;
    </motion.span>
  );
}

export function ScrollIlluminateText({
  kicker,
  segments,
}: {
  kicker: string;
  segments: Segment[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 85%", "end 45%"],
  });

  const words: { word: string; accent?: boolean }[] = [];
  for (const seg of segments) {
    for (const w of seg.text.trim().split(/\s+/)) {
      if (w) words.push({ word: w, accent: seg.accent });
    }
  }

  return (
    <div ref={containerRef} className="mb-14 max-w-4xl">
      <p className="as-kicker">{kicker}</p>
      <p className="font-display mt-4 text-xl font-bold leading-[1.2] tracking-[-0.025em] sm:text-2xl lg:text-[2.15rem]">
        {words.map((item, idx) => {
          const start = idx / words.length;
          const end = Math.min(1, start + 1.6 / words.length);
          return (
            <IlluminatedWord
              key={`${item.word}-${idx}`}
              word={item.word}
              accent={item.accent}
              progress={scrollYProgress}
              start={start}
              end={end}
              reduce={reduce}
            />
          );
        })}
      </p>
    </div>
  );
}
