"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Icon3D, Icon3DName, Icon3DVariant } from "@/components/Icon3D";
import { LiveCharacter3D } from "@/components/LiveCharacter3D";

/* ============================================================
   PARALLAX HERO BANNER — ESCENARIO ARTSTOCK CON CERO TRASLAPE
   - La etiqueta superior (characterBubble) y la inferior (characterChip)
     se ubican en flujo propio FUERA del marco del personaje: jamás
     pueden tapar la cabeza, el rostro o las manos del personaje.
   - Animación 3D orgánica (giro sutil de cabeza/mirada, balanceo,
     respiración, halo giratorio y paneo Ken Burns en el fondo).
   - Sin fondo perfilado del logo ADBA; deja brillar el circuito vivo.
   ============================================================ */

export interface ParallaxHeroBannerProps {
  image: string;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
  badge?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  accentHex?: string;
  glowRgba?: string;
  icon3D?: { name: Icon3DName; variant: Icon3DVariant };
  showLogo?: boolean;
  actions?: React.ReactNode;
  compact?: boolean;
  characterImage?: string;
  characterAlt?: string;
  characterTintRgb?: string;
  characterBubble?: string;
  characterChip?: string;
}

export function ParallaxHeroBanner({
  image,
  imageAlt,
  imageWidth = 1280,
  imageHeight = 854,
  badge,
  title,
  subtitle,
  accentHex = "#c864ff",
  glowRgba = "rgba(176, 38, 255, 0.36)",
  icon3D,
  showLogo = false,
  actions,
  compact = false,
  characterImage,
  characterAlt,
  characterTintRgb = "176 38 255",
  characterBubble,
  characterChip,
}: ParallaxHeroBannerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["-5%", "14%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.15]);

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 14;
    const ry = (x - 0.5) * 14;
    el.classList.add("activa");
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  };

  const handleStageLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.classList.remove("activa");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={containerRef}
      style={
        {
          "--card-glow": glowRgba,
          "--tinte": characterTintRgb,
        } as React.CSSProperties
      }
      className={`relative overflow-hidden rounded-[30px] border border-white/[0.1] bg-[#000000]/82 shadow-[0_32px_90px_-30px_rgba(0,0,0,0.95)] ${
        compact
          ? "min-h-[300px] sm:min-h-[340px]"
          : "min-h-[400px] sm:min-h-[450px]"
      }`}
    >
      {/* Continuous Ken Burns + Scroll Parallax Background */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="pointer-events-none absolute -inset-y-10 inset-x-0 will-change-transform"
      >
        <img
          src={image}
          alt={imageAlt}
          width={imageWidth}
          height={imageHeight}
          fetchPriority="high"
          decoding="async"
          className={`as-svc-bg-drift h-full w-full object-cover object-center ${
            characterImage ? "opacity-22" : "opacity-75"
          }`}
        />
      </motion.div>

      <div className="as-particulas opacity-45" aria-hidden="true" />
      <div className="as-hero-grid" aria-hidden="true" />
      <div className="as-hero-frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      {/* Atmospheric Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#000000]/96 via-[#000000]/78 to-[#000000]/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(55% 65% at 76% 52%, rgb(${characterTintRgb} / 0.24), transparent 72%)`,
        }}
      />

      {/* Foreground Split Stage */}
      <div
        className={`relative z-10 grid items-center gap-8 px-6 py-9 sm:px-10 sm:py-11 lg:px-12 ${
          characterImage ? "lg:grid-cols-12" : ""
        }`}
      >
        <div className={characterImage ? "lg:col-span-7" : "max-w-3xl"}>
          <div className="flex flex-wrap items-center gap-3">
            {showLogo ? (
              <img
                src="/images/adba-logo.png"
                alt="ADBA ad"
                width={512}
                height={198}
                className="h-10 w-auto object-contain sm:h-12"
              />
            ) : null}

            {!characterImage && icon3D ? (
              <Icon3D
                name={icon3D.name}
                variant={icon3D.variant}
                size="lg"
              />
            ) : null}

            {badge ? (
              <span
                className="as-kicker rounded-full border border-white/12 bg-[#0d0b14]/90 px-3.5 py-1.5"
                style={{ color: accentHex }}
              >
                {badge}
              </span>
            ) : null}
          </div>

          <h1
            className={`font-display mt-4 font-extrabold uppercase leading-[1.03] tracking-[-0.03em] text-[#f3eff2] ${
              compact
                ? "text-2xl sm:text-3xl lg:text-[2.45rem]"
                : "text-2xl sm:text-4xl lg:text-[2.75rem]"
            }`}
          >
            {title}
          </h1>

          {subtitle ? (
            <p className="mt-3.5 max-w-xl text-xs leading-relaxed text-[#a9a2aa] sm:text-sm">
              {subtitle}
            </p>
          ) : null}

          {actions ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {actions}
            </div>
          ) : null}
        </div>

        {/* Right Animated 3D Character Stage — ZERO-OVERLAP STACKED FLOW */}
        {characterImage ? (
          <div className="as-svc-stage lg:col-span-5">
            {/* Top pill lives in its own row ABOVE the character: IMPOSSIBLE to cover the face */}
            {characterBubble ? (
              <div className="relative z-10 mb-7 flex w-full max-w-[300px] justify-end">
                <span className="as-svc-bubble-clean">
                  <span className="as-live-dot" aria-hidden="true" />
                  <span>{characterBubble}</span>
                </span>
              </div>
            ) : null}

            <div
              className="as-svc-card-wrap"
              style={
                {
                  "--tinte": characterTintRgb,
                } as React.CSSProperties
              }
              onPointerMove={handleStageMove}
              onPointerLeave={handleStageLeave}
            >
              <div className="as-svc-panel" aria-hidden="true" />
              <div className="as-svc-char">
                <LiveCharacter3D
                  src={characterImage}
                  alt={characterAlt ?? imageAlt}
                  eager
                  active
                />
              </div>
            </div>

            {/* Bottom chip lives cleanly BELOW the card: never covers props */}
            {characterChip ? (
              <div className="relative z-10 mt-3.5 flex w-full max-w-[300px] justify-center">
                <span className="as-svc-chip-clean">
                  <span
                    className="h-2 w-2 rounded-full bg-[#c864ff] shadow-[0_0_8px_#c864ff]"
                    aria-hidden="true"
                  />
                  <span>{characterChip}</span>
                </span>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
