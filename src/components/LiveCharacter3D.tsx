"use client";

import React, { useMemo } from "react";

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

const PERSONALITY_MAP: Record<string, CharacterPersonality> = {
  "char-impresion": "impresion",
  "char-diseno": "diseno",
  "char-web": "web",
  "char-uv": "uv",
  "char-textil": "textil",
};

function resolvePersonality(src: string, explicitId?: string): CharacterPersonality {
  for (const [key, id] of Object.entries(PERSONALITY_MAP)) {
    if (src.includes(key)) return id;
  }
  return (explicitId as CharacterPersonality) || "default";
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
  const personality = useMemo(
    () => resolvePersonality(src, characterId),
    [src, characterId]
  );

  return (
    <span
      className={`as-live-char as-alive-${personality} ${active ? "is-active" : ""} ${
        paused ? "is-paused" : ""
      } ${className}`}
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

      {/* Localized signature studio gleam / neon pulse anchored to each character's tool */}
      {personality === "diseno" ? (
        <>
          <span className="as-prop-spark as-prop-diseno-nib" aria-hidden="true" />
          <span className="as-prop-glow as-prop-diseno-tablet" aria-hidden="true" />
        </>
      ) : null}
      {personality === "impresion" ? (
        <span className="as-prop-glow as-prop-impresion-fan" aria-hidden="true" />
      ) : null}
      {personality === "web" ? (
        <span className="as-prop-glow as-prop-web-laptop" aria-hidden="true" />
      ) : null}
      {personality === "uv" ? (
        <span className="as-prop-spark as-prop-uv-tumbler" aria-hidden="true" />
      ) : null}
      {personality === "textil" ? (
        <span className="as-prop-glow as-prop-textil-phoenix" aria-hidden="true" />
      ) : null}
    </span>
  );
}
