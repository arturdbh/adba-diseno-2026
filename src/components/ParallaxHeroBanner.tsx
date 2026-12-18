"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Icon3D, Icon3DName, Icon3DVariant } from "@/components/Icon3D";

/* ============================================================
   PARALLAX HERO BANNER — IMPACTANTE CON MOVIMIENTO AL SCROLL
   Usado en La Capital, todas las subpáginas y Plazas.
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
}

export function ParallaxHeroBanner({
  image,
  imageAlt,
  imageWidth = 1280,
  imageHeight = 854,
  badge,
  title,
  subtitle,
  accentHex = "#56b4e9",
  glowRgba = "rgba(86, 180, 233, 0.42)",
  icon3D,
  showLogo = false,
  actions,
  compact = false,
}: ParallaxHeroBannerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Clearly visible smooth scroll-linked image parallax + subtle zoom
  const imageY = useTransform(scrollYProgress, [0, 1], ["-6%", "18%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.2]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  return (
    <div
      ref={containerRef}
      style={
        {
          "--card-glow": glowRgba,
        } as React.CSSProperties
      }
      className={`apple-glass relative overflow-hidden rounded-[34px] ${
        compact
          ? "min-h-[300px] sm:min-h-[360px]"
          : "min-h-[430px] sm:min-h-[520px]"
      }`}
    >
      {/* Scroll-Driven Parallax Background Image */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="pointer-events-none absolute -inset-y-12 inset-x-0 will-change-transform"
      >
        <img
          src={image}
          alt={imageAlt}
          width={imageWidth}
          height={imageHeight}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center opacity-85"
        />
      </motion.div>

      {/* Atmospheric Dark Scrims so photography pops while text stays razor sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(60% 60% at 50% 100%, ${glowRgba}, transparent 72%)`,
        }}
      />

      {/* Foreground Content */}
      <motion.div
        style={{ y: contentY }}
        className={`relative z-10 flex h-full flex-col justify-end px-6 sm:px-10 lg:px-14 ${
          compact
            ? "min-h-[300px] py-8 sm:min-h-[360px] sm:py-10"
            : "min-h-[430px] py-10 sm:min-h-[520px] sm:py-14"
        }`}
      >
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3.5">
            {showLogo ? (
              <img
                src="/images/adba-logo.png"
                alt="ADBA ad"
                width={512}
                height={198}
                className="h-11 w-auto object-contain drop-shadow-[0_10px_28px_rgba(86,180,233,0.4)] sm:h-14"
              />
            ) : null}

            {icon3D ? (
              <Icon3D
                name={icon3D.name}
                variant={icon3D.variant}
                size="lg"
              />
            ) : null}

            {badge ? (
              <span
                className="inline-flex items-center rounded-full border border-white/20 bg-black/55 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-xl"
                style={{ color: accentHex }}
              >
                {badge}
              </span>
            ) : null}
          </div>

          <h1
            className={`font-display mt-4 font-semibold leading-[1.04] tracking-[-0.035em] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] ${
              compact
                ? "text-3xl sm:text-5xl"
                : "text-4xl sm:text-6xl lg:text-[64px]"
            }`}
          >
            {title}
          </h1>

          {subtitle ? (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              {subtitle}
            </p>
          ) : null}

          {actions ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {actions}
            </div>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
