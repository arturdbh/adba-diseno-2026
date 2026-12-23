"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/* ============================================================
   ARTSTOCK WELCOME INTRO — ADBA DISEÑO
   - Animación cinematográfica breve (~1.6s) con logo ADBA y letras
     subiendo una por una.
   - Se muestra solo 1 vez por sesión en portada (/) y se puede
     saltar al instante con un clic o tecla Escape.
   - Respeta prefers-reduced-motion.
   ============================================================ */

const INTRO_KEY = "adba_artstock_intro_v1";
const LETTERS = ["A", "D", "B", "A", " ", "D", "I", "S", "E", "Ñ", "O"];

export function ArtStockIntro() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"hidden" | "show" | "leaving">("hidden");

  useEffect(() => {
    if (pathname !== "/") return;
    if (typeof window === "undefined") return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    try {
      if (window.sessionStorage.getItem(INTRO_KEY) === "1") return;
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // ignore private-mode storage restrictions
    }

    setPhase("show");

    const leaveTimer = window.setTimeout(() => {
      setPhase("leaving");
    }, 1550);

    const hideTimer = window.setTimeout(() => {
      setPhase("hidden");
    }, 2200);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        setPhase("leaving");
        window.setTimeout(() => setPhase("hidden"), 450);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pathname]);

  if (phase === "hidden") return null;

  const dismiss = () => {
    setPhase("leaving");
    window.setTimeout(() => setPhase("hidden"), 450);
  };

  return (
    <div
      role="presentation"
      onClick={dismiss}
      className={`fixed inset-0 z-[100] grid cursor-pointer place-items-center bg-[#09080b] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Ambient crimson glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[#ea0053]/20 blur-[90px]"
      />

      <div
        className={`relative flex flex-col items-center gap-5 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          phase === "leaving" ? "scale-105 blur-sm" : "scale-100"
        }`}
      >
        {/* Logo emblem with crimson halo */}
        <div className="relative flex items-center justify-center rounded-3xl border border-white/10 bg-[#131116] px-6 py-4 shadow-[0_0_60px_-10px_rgba(234,0,83,0.6)]">
          <img
            src="/images/adba-logo.png"
            alt="ADBA Diseño"
            width={512}
            height={198}
            className="h-14 w-auto object-contain sm:h-16"
          />
        </div>

        {/* Rising letters */}
        <p
          aria-hidden="true"
          className="font-display flex items-center gap-[0.18em] overflow-hidden text-lg font-extrabold tracking-[0.14em] text-[#f3eff2] sm:text-xl"
        >
          {LETTERS.map((ch, idx) =>
            ch === " " ? (
              <span key={`sp-${idx}`} className="w-2.5" />
            ) : (
              <span
                key={`${ch}-${idx}`}
                className="as-intro-letter"
                style={{
                  animationDelay: `${180 + idx * 45}ms`,
                  color: idx < 4 ? "#f3eff2" : "#ff2e63",
                }}
              >
                {ch}
              </span>
            )
          )}
        </p>

        <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#a9a2aa]">
          Diseño · Web · Konica · DTF UV &amp; Textil
        </p>
      </div>

      <span className="font-mono-tech absolute bottom-7 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.18em] text-white/45">
        Toca para entrar
      </span>
    </div>
  );
}
