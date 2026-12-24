"use client";

import React, { useEffect, useRef } from "react";

/* ============================================================
   ARTSTOCK CIRCUIT GRID BACKGROUND — RÉPLICA EXACTA DE fondo.js
   - Rejilla milimetrada simétrica centrada: puntitos cada 28 px,
     líneas finas cada 112 px y cruces carmesí en cada intersección.
   - Pulsos luminosos carmesí (#ea0053 / #ff2e63) que nacen en pares
     espejo (horizontales desde el centro y verticales simétricos)
     y encienden cada cruz por la que pasan.
   - Iluminación reactiva de puntos en radio de 140 px al mover el mouse.
   ============================================================ */

interface Pulse {
  x: number;
  y: number;
  dx: number;
  dy: number;
  d: number;
  L: number;
  v: number;
  c: string;
}

export function ArtStockCircuitCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const base = document.createElement("canvas");
    const bx = base.getContext("2d");
    if (!bx) return;

    const G = 28;
    const M = G * 4;
    const T = 78;
    // Paleta oficial ADBA Remisión: Neón Púrpura (#b026ff), Azul Eléctrico (#00e5ff) y Naranja Neón (#ff6700)
    const COLORS = ["176,38,255", "176,38,255", "0,229,255", "255,103,0"];

    let W = 0;
    let H = 0;
    let CX = 0;
    let CY = 0;
    let DPR = 1;
    let X0 = 0;
    let Y0 = 0;
    let cols: number[] = [];
    let rows: number[] = [];
    let pulses: Pulse[] = [];
    let nextSpawn = 0;
    let mx = -999;
    let my = -999;
    let last = 0;
    let raf = 0;
    let resizeTimer = 0;

    const drawCross = (c: CanvasRenderingContext2D, x: number, y: number) => {
      c.moveTo(x - 4, y);
      c.lineTo(x + 4, y);
      c.moveTo(x, y - 4);
      c.lineTo(x, y + 4);
    };

    const build = () => {
      DPR = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      CX = Math.round(W / 2) + 0.5;
      CY = Math.round(H / 2) + 0.5;
      cv.width = base.width = Math.round(W * DPR);
      cv.height = base.height = Math.round(H * DPR);
      bx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      bx.clearRect(0, 0, W, H);

      X0 = CX - Math.ceil(CX / G) * G;
      Y0 = CY - Math.ceil(CY / G) * G;

      // Millimeter dots every 28px
      bx.fillStyle = "rgba(255,255,255,0.055)";
      for (let x = X0; x <= W; x += G) {
        for (let y = Y0; y <= H; y += G) {
          bx.fillRect(x - 0.65, y - 0.65, 1.3, 1.3);
        }
      }

      cols = [];
      rows = [];
      for (let x = CX - Math.floor(CX / M) * M; x <= W; x += M) cols.push(x);
      for (let y = CY - Math.floor(CY / M) * M; y <= H; y += M) rows.push(y);

      // Hairline symmetric grid lines
      bx.lineWidth = 1;
      bx.strokeStyle = "rgba(255,255,255,0.024)";
      bx.beginPath();
      cols.forEach((c) => {
        bx.moveTo(c, 0);
        bx.lineTo(c, H);
      });
      rows.forEach((r) => {
        bx.moveTo(0, r);
        bx.lineTo(W, r);
      });
      bx.stroke();

      // Neon purple crosshairs at intersections
      bx.strokeStyle = "rgba(176,38,255,0.2)";
      bx.beginPath();
      cols.forEach((c) => {
        rows.forEach((r) => drawCross(bx, c, r));
      });
      bx.stroke();

      pulses = [];
      nextSpawn = (window.performance ? performance.now() : 0) + 450;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0, W, H);
    };

    const spawn = (now: number) => {
      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      const v = 65 + Math.random() * 35;
      if (Math.random() < 0.5 && rows.length) {
        const r = rows[Math.floor(Math.random() * rows.length)];
        pulses.push({ x: CX, y: r, dx: 1, dy: 0, d: 0, L: W - CX, v, c });
        pulses.push({ x: CX, y: r, dx: -1, dy: 0, d: 0, L: CX, v, c });
      } else {
        const k = Math.floor(Math.random() * (Math.floor(CX / M) + 1));
        const dir = Math.random() < 0.5 ? 1 : -1;
        const y0 = dir > 0 ? 0 : H;
        pulses.push({ x: CX + k * M, y: y0, dx: 0, dy: dir, d: 0, L: H, v, c });
        if (k) {
          pulses.push({ x: CX - k * M, y: y0, dx: 0, dy: dir, d: 0, L: H, v, c });
        }
      }
      nextSpawn = now + 1800 + Math.random() * 2000;
    };

    const drawPulse = (q: Pulse) => {
      const hx = q.x + q.dx * Math.min(q.d, q.L);
      const hy = q.y + q.dy * Math.min(q.d, q.L);
      const td = Math.max(0, q.d - T);
      const tx = q.x + q.dx * td;
      const ty = q.y + q.dy * td;
      const fade = Math.max(0, Math.min(1, q.d / 90, (q.L + T - q.d) / 120));
      if (fade <= 0) return;

      const g = ctx.createLinearGradient(tx, ty, hx, hy);
      g.addColorStop(0, `rgba(${q.c},0)`);
      g.addColorStop(1, `rgba(${q.c},${(0.8 * fade).toFixed(3)})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      if (q.d > q.L) return;

      const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 11);
      hg.addColorStop(0, `rgba(${q.c},${(0.45 * fade).toFixed(3)})`);
      hg.addColorStop(1, `rgba(${q.c},0)`);
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(hx, hy, 11, 0, Math.PI * 2);
      ctx.fill();

      // Illuminate nearest crosshair when pulse crosses it
      const nx = q.dx ? CX + Math.round((hx - CX) / M) * M : q.x;
      const ny = q.dy ? CY + Math.round((hy - CY) / M) * M : q.y;
      const dd = Math.abs(nx - hx) + Math.abs(ny - hy);
      if (dd < 28) {
        ctx.strokeStyle = `rgba(${q.c},${(0.9 * fade * (1 - dd / 28)).toFixed(3)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        drawCross(ctx, nx, ny);
        ctx.stroke();
      }
    };

    const frame = (now: number) => {
      raf = window.requestAnimationFrame(frame);
      if (now - last < 33) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0, W, H);

      // Cursor proximity crimson dots
      if (mx > -500) {
        const r = 145;
        const x0 = X0 + Math.floor((mx - r - X0) / G) * G;
        const y0 = Y0 + Math.floor((my - r - Y0) / G) * G;
        for (let gx = x0; gx < mx + r; gx += G) {
          for (let gy = y0; gy < my + r; gy += G) {
            const dd = Math.hypot(gx - mx, gy - my);
            if (dd < r) {
              ctx.fillStyle = `rgba(176,38,255,${(0.55 * (1 - dd / r)).toFixed(3)})`;
              ctx.fillRect(gx - 1.2, gy - 1.2, 2.4, 2.4);
            }
          }
        }
      }

      if (now >= nextSpawn && pulses.length < 8) spawn(now);

      for (let i = pulses.length - 1; i >= 0; i--) {
        const q = pulses[i];
        q.d += q.v * dt;
        if (q.d > q.L + T) {
          pulses.splice(i, 1);
          continue;
        }
        drawPulse(q);
      }
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 180);
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const onLeave = () => {
      mx = -999;
      my = -999;
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf && !quieto) {
        last = 0;
        raf = window.requestAnimationFrame(frame);
      }
    };

    window.addEventListener("resize", onResize);
    build();

    if (!quieto) {
      if (fine) {
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
      }
      document.addEventListener("visibilitychange", onVisibility);
      raf = window.requestAnimationFrame(frame);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(resizeTimer);
      if (raf) window.cancelAnimationFrame(raf);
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
