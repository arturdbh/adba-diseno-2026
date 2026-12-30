"use client";

import React, { useEffect, useRef } from "react";

/* ============================================================
   TRON-STYLE CIRCUIT PULSES + STUDIO BEAM (ULTRA-LIGHTWEIGHT)
   - Rejilla milimetrada y haz de luz cenital en CSS estático (0% CPU).
   - Canvas ligero (DPR=1, máx 6 pulsos espejo simultáneos, 24fps)
     dibujando únicamente los pulsos rectilíneos estilo Tron en azul
     glaciar (#7dd3fc / #38bdf8 / blanco) que encienden cada cruz al
     pasar — < 0.2 ms por cuadro, sin frenar el scroll ni las tarjetas.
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

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const G = 28;
    const M = G * 4; // 112px major grid lines
    const TAIL = 92;
    const COLORS = ["125,211,252", "56,189,248", "241,247,255"];

    let W = 0;
    let H = 0;
    let CX = 0;
    let CY = 0;
    let cols: number[] = [];
    let rows: number[] = [];
    let pulses: Pulse[] = [];
    let nextSpawn = 0;
    let last = 0;
    let raf = 0;
    let resizeTimer = 0;

    // Static offscreen layer for crisp intersection crosshairs (drawn ONCE on resize)
    const base = document.createElement("canvas");
    const bx = base.getContext("2d");
    if (!bx) return;

    const drawCross = (c: CanvasRenderingContext2D, x: number, y: number) => {
      c.moveTo(x - 4, y);
      c.lineTo(x + 4, y);
      c.moveTo(x, y - 4);
      c.lineTo(x, y + 4);
    };

    const build = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      if (W <= 0 || H <= 0) return;
      CX = Math.round(W / 2) + 0.5;
      CY = Math.round(H / 2) + 0.5;
      // DPR = 1 keeps GPU upload 4x lighter while thin 1px Tron lines stay razor-sharp
      cv.width = base.width = W;
      cv.height = base.height = H;
      bx.clearRect(0, 0, W, H);

      cols = [];
      rows = [];
      for (let x = CX - Math.floor(CX / M) * M; x <= W; x += M) cols.push(x);
      for (let y = CY - Math.floor(CY / M) * M; y <= H; y += M) rows.push(y);

      // Subtle major grid lines & intersection crosshairs drawn once
      bx.lineWidth = 1;
      bx.strokeStyle = "rgba(200,224,248,0.032)";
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

      bx.strokeStyle = "rgba(125,211,252,0.13)";
      bx.beginPath();
      cols.forEach((c) => {
        rows.forEach((r) => drawCross(bx, c, r));
      });
      bx.stroke();

      pulses = [];
      nextSpawn = (window.performance ? performance.now() : 0) + 350;
      if (W <= 0 || H <= 0 || base.width <= 0 || base.height <= 0) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0);
    };

    const spawn = (now: number) => {
      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      const v = 78 + Math.random() * 44;
      if (Math.random() < 0.52 && rows.length) {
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
      nextSpawn = now + 1500 + Math.random() * 1700;
    };

    const drawPulse = (q: Pulse) => {
      const hx = q.x + q.dx * Math.min(q.d, q.L);
      const hy = q.y + q.dy * Math.min(q.d, q.L);
      const td = Math.max(0, q.d - TAIL);
      const tx = q.x + q.dx * td;
      const ty = q.y + q.dy * td;
      const fade = Math.max(0, Math.min(1, q.d / 85, (q.L + TAIL - q.d) / 115));
      if (fade <= 0) return;

      const grad = ctx.createLinearGradient(tx, ty, hx, hy);
      grad.addColorStop(0, `rgba(${q.c},0)`);
      grad.addColorStop(1, `rgba(${q.c},${(0.58 * fade).toFixed(3)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      if (q.d > q.L) return;

      // Crisp Tron head spark
      ctx.fillStyle = `rgba(${q.c},${(0.65 * fade).toFixed(3)})`;
      ctx.fillRect(hx - 1.5, hy - 1.5, 3, 3);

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
      if (now - last < 40) return; // ~25fps silky Tron pulse cadence, ultra-low CPU
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;

      if (W <= 0 || H <= 0 || base.width <= 0 || base.height <= 0) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0);

      if (now >= nextSpawn && pulses.length < 6) spawn(now);

      for (let i = pulses.length - 1; i >= 0; i--) {
        const q = pulses[i];
        q.d += q.v * dt;
        if (q.d > q.L + TAIL) {
          pulses.splice(i, 1);
          continue;
        }
        drawPulse(q);
      }
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 200);
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf && !reduce) {
        last = 0;
        raf = window.requestAnimationFrame(frame);
      }
    };

    build();
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    if (!reduce) {
      raf = window.requestAnimationFrame(frame);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Ultra-light static millimeter studio grid */}
      <div className="as-studio-grid absolute inset-0 opacity-70" />

      {/* Lightweight Tron straight-line mirrored circuit pulses */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Soft diagonal volumetric studio light beam from top-right */}
      <div className="as-studio-beam absolute -right-[12%] -top-[18%] h-[78vh] w-[72vw] rounded-full" />

      {/* Dual-depth cinema bokeh orbs */}
      <span className="as-bokeh as-bokeh-1" />
      <span className="as-bokeh as-bokeh-2" />
      <span className="as-bokeh as-bokeh-3" />
      <span className="as-bokeh as-bokeh-4" />
    </div>
  );
}
