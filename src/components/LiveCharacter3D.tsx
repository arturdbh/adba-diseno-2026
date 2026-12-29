"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type CharacterPersonality = "impresion" | "diseno" | "web" | "uv" | "textil" | "default";

interface LiveCharacter3DProps {
  src: string;
  alt: string;
  characterId?: string;
  eager?: boolean;
  active?: boolean;
  paused?: boolean;
  className?: string;
}

const BLINK_MAP: Record<string, { id: CharacterPersonality; blinkSrc: string; seedMs: number }> = {
  "char-impresion": { id: "impresion", blinkSrc: "/images/char-impresion-blink.png?v=4", seedMs: 900 },
  "char-diseno": { id: "diseno", blinkSrc: "/images/char-diseno-blink.png?v=4", seedMs: 1700 },
  "char-web": { id: "web", blinkSrc: "/images/char-web-blink.png?v=4", seedMs: 2400 },
  "char-uv": { id: "uv", blinkSrc: "/images/char-uv-blink.png?v=4", seedMs: 1300 },
  "char-textil": { id: "textil", blinkSrc: "/images/char-textil-blink.png?v=4", seedMs: 2900 },
};

function resolveCharacterMeta(src: string, explicitId?: string) {
  for (const [key, meta] of Object.entries(BLINK_MAP)) {
    if (src.includes(key)) {
      return meta;
    }
  }
  const fallbackId = (explicitId as CharacterPersonality) || "default";
  return { id: fallbackId, blinkSrc: null as string | null, seedMs: 1500 };
}

export function LiveCharacter3D({
  src,
  alt,
  characterId,
  eager = false,
  active = false,
  paused = false,
  className = "",
}: LiveCharacter3DProps) {
  const meta = useMemo(() => resolveCharacterMeta(src, characterId), [src, characterId]);
  const [blinking, setBlinking] = useState(false);
  const [nodPulse, setNodPulse] = useState(false);
  const prevActiveRef = useRef(active);

  // Natural asynchronous human blinking (random 2.7s-5.3s interval + 22% realistic double-blink)
  useEffect(() => {
    if (!meta.blinkSrc || paused) {
      setBlinking(false);
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let cancelled = false;
    const timers: number[] = [];

    const scheduleNext = (delayMs: number) => {
      const t = window.setTimeout(() => {
        if (cancelled) return;
        setBlinking(true);

        const closeDur = 125 + Math.floor(Math.random() * 35);
        const tOpen = window.setTimeout(() => {
          if (cancelled) return;
          setBlinking(false);

          // 22% chance of natural double-blink
          if (Math.random() < 0.22) {
            const t2 = window.setTimeout(() => {
              if (cancelled) return;
              setBlinking(true);
              const t2Open = window.setTimeout(() => {
                if (cancelled) return;
                setBlinking(false);
                scheduleNext(2800 + Math.floor(Math.random() * 2600));
              }, 120);
              timers.push(t2Open);
            }, 135);
            timers.push(t2);
          } else {
            scheduleNext(2700 + Math.floor(Math.random() * 2600));
          }
        }, closeDur);
        timers.push(tOpen);
      }, delayMs);
      timers.push(t);
    };

    scheduleNext(meta.seedMs + Math.floor(Math.random() * 1400));

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [meta.blinkSrc, meta.seedMs, paused]);

  // Friendly welcome micro-blink + subtle greeting nod whenever this character steps into the active center slot
  useEffect(() => {
    if (active && !prevActiveRef.current && !paused) {
      setNodPulse(true);
      const tNod = window.setTimeout(() => setNodPulse(false), 680);
      let tBlink1: number | undefined;
      let tBlink2: number | undefined;
      if (meta.blinkSrc) {
        tBlink1 = window.setTimeout(() => {
          setBlinking(true);
          tBlink2 = window.setTimeout(() => setBlinking(false), 135);
        }, 210);
      }
      prevActiveRef.current = active;
      return () => {
        window.clearTimeout(tNod);
        if (tBlink1) window.clearTimeout(tBlink1);
        if (tBlink2) window.clearTimeout(tBlink2);
      };
    }
    prevActiveRef.current = active;
  }, [active, paused, meta.blinkSrc]);

  const personalityClass = `as-alive-${meta.id}`;

  return (
    <span
      className={`as-live-char ${personalityClass} ${active ? "is-active" : ""} ${
        nodPulse ? "is-greeting" : ""
      } ${paused ? "is-paused" : ""} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        width={680}
        height={960}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="as-live-base"
      />

      {meta.blinkSrc ? (
        <img
          src={meta.blinkSrc}
          alt=""
          aria-hidden="true"
          width={680}
          height={960}
          loading="eager"
          decoding="async"
          className={`as-live-blink ${blinking ? "is-closed" : ""}`}
        />
      ) : null}

      {/* Localized signature studio gleam / neon pulse anchored to each character's tool */}
      {meta.id === "diseno" ? (
        <>
          <span className="as-prop-spark as-prop-diseno-nib" aria-hidden="true" />
          <span className="as-prop-glow as-prop-diseno-tablet" aria-hidden="true" />
        </>
      ) : null}
      {meta.id === "impresion" ? (
        <span className="as-prop-glow as-prop-impresion-fan" aria-hidden="true" />
      ) : null}
      {meta.id === "web" ? (
        <span className="as-prop-glow as-prop-web-laptop" aria-hidden="true" />
      ) : null}
      {meta.id === "uv" ? (
        <span className="as-prop-spark as-prop-uv-tumbler" aria-hidden="true" />
      ) : null}
      {meta.id === "textil" ? (
        <span className="as-prop-glow as-prop-textil-phoenix" aria-hidden="true" />
      ) : null}
    </span>
  );
}
