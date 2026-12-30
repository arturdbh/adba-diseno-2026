"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/* ============================================================
   WELCOME INTRO — ADBA DISEÑO (SOLO LOGO SIN CAJA · ~5.2s)
   - Logo ADBA flotando limpio y solo sobre fondo pizarra nocturno
     (sin caja, sin bordes) con duración extendida (+3s).
   - Se muestra 1 vez por sesión en portada (/) y se puede saltar
     al instante con clic o tecla Escape/Enter/Espacio.
   - Respeta prefers-reduced-motion.
   ============================================================ */

const INTRO_KEY = "adba_artstock_intro_v2";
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

    // Previous duration: 1550ms -> 2200ms. Added +3000ms per user request -> 4550ms -> 5200ms.
    const leaveTimer = window.setTimeout(() => {
      setPhase("leaving");
    }, 4550);

    const hideTimer = window.setTimeout(() => {
      setPhase("hidden");
    }, 5200);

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
      style={{
        background:
          "radial-gradient(62% 55% at 72% 28%, rgba(56, 86, 124, 0.28), transparent 72%), #0a1019",
      }}
      className={`fixed inset-0 z-[100] grid cursor-pointer place-items-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Ultra-subtle glacier studio aura behind the solo logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[#7dd3fc]/10 blur-[110px]"
      />

      <div
        className={`relative flex flex-col items-center gap-6 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          phase === "leaving" ? "scale-105 blur-sm" : "scale-100"
        }`}
      >
        {/* Solo ADBA logo — completely clean, zero box/frame */}
        <img
          src="/images/adba-logo.png"
          alt="ADBA Diseño"
          width={512}
          height={198}
          className="as-intro-logo h-20 w-auto object-contain drop-shadow-[0_14px_38px_rgba(125,211,252,0.22)] sm:h-28"
        />

        {/* Rising letters */}
        <p
          aria-hidden="true"
          className="font-display flex items-center gap-[0.18em] overflow-hidden text-lg font-extrabold tracking-[0.14em] text-[#f4f8fd] sm:text-xl"
        >
          {LETTERS.map((ch, idx) =>
            ch === " " ? (
              <span key={`sp-${idx}`} className="w-2.5" />
            ) : (
              <span
                key={`${ch}-${idx}`}
                className="as-intro-letter"
                style={{
                  animationDelay: `${260 + idx * 55}ms`,
                  color: idx < 4 ? "#f4f8fd" : "#7dd3fc",
                }}
              >
                {ch}
              </span>
            )
          )}
        </p>

        <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#9aa9bc]">
          Diseño · Web · Konica · DTF UV &amp; Textil
        </p>
      </div>

      <span className="font-mono-tech absolute bottom-7 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.18em] text-[#9aa9bc]/70">
        Toca para entrar
      </span>
    </div>
  );
}
