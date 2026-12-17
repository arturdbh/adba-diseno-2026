"use client";

import React, { useEffect, useRef } from "react";

/* ============================================================
   BOUNCING LUMINOUS ORBS CANVAS — OPTIMIZADO GPU/BATERÍA
   - Renderizado interno al 50% (75% menos carga GPU para gradientes suaves).
   - Pausa automática cuando la pestaña está oculta (visibilitychange).
   - Respeta prefers-reduced-motion dibujando un solo cuadro estático.
   ============================================================ */

interface Orb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
}

const ADBA_ORB_SPECS = [
  { color: "86, 180, 233", radius: 220, alpha: 0.32, vx: 0.48, vy: 0.34 },
  { color: "124, 58, 237", radius: 250, alpha: 0.3, vx: -0.4, vy: 0.38 },
  { color: "225, 29, 116", radius: 230, alpha: 0.28, vx: 0.44, vy: -0.35 },
  { color: "245, 130, 32", radius: 210, alpha: 0.26, vx: -0.38, vy: -0.32 },
  { color: "247, 198, 36", radius: 195, alpha: 0.24, vx: 0.34, vy: 0.42 },
  { color: "107, 179, 74", radius: 215, alpha: 0.25, vx: -0.34, vy: 0.3 },
  { color: "229, 37, 33", radius: 200, alpha: 0.24, vx: 0.36, vy: -0.4 },
];

const RENDER_SCALE = 0.5;

export function BouncingOrbsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = Math.max(1, Math.round(window.innerWidth * RENDER_SCALE));
    let height = Math.max(1, Math.round(window.innerHeight * RENDER_SCALE));
    let rafId = 0;
    let running = !document.hidden;

    const resize = () => {
      width = Math.max(1, Math.round(window.innerWidth * RENDER_SCALE));
      height = Math.max(1, Math.round(window.innerHeight * RENDER_SCALE));
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const orbs: Orb[] = ADBA_ORB_SPECS.map((spec, idx) => ({
      x: ((idx + 1) / (ADBA_ORB_SPECS.length + 1)) * width,
      y: ((idx % 3) * 0.32 + 0.18) * height,
      vx: spec.vx * RENDER_SCALE,
      vy: spec.vy * RENDER_SCALE,
      radius: Math.min(spec.radius * RENDER_SCALE, Math.max(85, width * 0.24)),
      color: spec.color,
      alpha: spec.alpha,
    }));

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "screen";

      for (const orb of orbs) {
        if (advance) {
          orb.x += orb.vx;
          orb.y += orb.vy;

          const pad = orb.radius * 0.35;
          if (orb.x < pad) {
            orb.x = pad;
            orb.vx = Math.abs(orb.vx);
          } else if (orb.x > width - pad) {
            orb.x = width - pad;
            orb.vx = -Math.abs(orb.vx);
          }

          if (orb.y < pad) {
            orb.y = pad;
            orb.vy = Math.abs(orb.vy);
          } else if (orb.y > height - pad) {
            orb.y = height - pad;
            orb.vy = -Math.abs(orb.vy);
          }
        }

        const grad = ctx.createRadialGradient(
          orb.x,
          orb.y,
          0,
          orb.x,
          orb.y,
          orb.radius
        );
        grad.addColorStop(0, `rgba(${orb.color}, ${orb.alpha})`);
        grad.addColorStop(
          0.45,
          `rgba(${orb.color}, ${(orb.alpha * 0.5).toFixed(3)})`
        );
        grad.addColorStop(1, `rgba(${orb.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let lastTs = 0;
    const FRAME_INTERVAL_MS = 33; // ~30fps: silky orbs, 50% less GPU backdrop-filter compositing

    const loop = (ts: number) => {
      if (!running) return;
      if (ts - lastTs >= FRAME_INTERVAL_MS) {
        lastTs = ts;
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const handleVisibility = () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(rafId);
      } else if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);

    if (prefersReducedMotion) {
      drawFrame(false);
    } else if (running) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      running = false;
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
