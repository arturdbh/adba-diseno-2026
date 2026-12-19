"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import {
  useEscape,
  useFocusTrap,
  useLockBodyScroll,
} from "@/lib/editorial-hooks";
import { EASE } from "@/lib/editorial-motion";

export interface LightboxItem {
  src: string;
  title: string;
  caption?: string;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onClose,
  onChange,
}: {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChange: (nextIndex: number) => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const open = activeIndex !== null && items.length > 0;
  const panelRef = useRef<HTMLDivElement>(null);

  useLockBodyScroll(open);
  useEscape(open, onClose);
  useFocusTrap(panelRef, open);

  useEffect(() => {
    if (!open || activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        onChange((activeIndex + 1) % items.length);
      } else if (e.key === "ArrowLeft") {
        onChange((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, activeIndex, items.length, onChange]);

  const current =
    open && activeIndex !== null ? items[activeIndex] ?? items[0] : null;

  return (
    <AnimatePresence>
      {open && current && activeIndex !== null ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada: ${current.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3, ease: EASE } }}
          exit={{ opacity: 0, transition: { duration: 0.22, ease: EASE } }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#03050c]/94 p-4 backdrop-blur-2xl sm:p-8"
        >
          <div
            ref={panelRef}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-white/18 bg-[#080a12]/90 shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="font-display text-xs font-semibold tracking-[0.14em] text-[#56b4e9]">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                <p className="truncate text-xs font-semibold text-white sm:text-sm">
                  {current.title}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar galería"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/10 text-white transition hover:bg-white hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex max-h-[68dvh] min-h-[260px] items-center justify-center overflow-hidden bg-black p-3 sm:p-5">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.src}
                  src={current.src}
                  alt={current.title}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    transition: { duration: reduce ? 0.15 : 0.4, ease: EASE },
                  }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          scale: 1.02,
                          transition: { duration: 0.2, ease: EASE },
                        }
                  }
                  className="max-h-[62dvh] w-auto rounded-2xl object-contain"
                />
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5">
              <p className="max-w-2xl text-xs leading-relaxed text-white/75">
                {current.caption ?? "Producción directa ADBA Diseño · Col. Obrera, CDMX"}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChange((activeIndex - 1 + items.length) % items.length)
                  }
                  aria-label="Foto anterior"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition hover:bg-white hover:text-black"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange((activeIndex + 1) % items.length)}
                  aria-label="Foto siguiente"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition hover:bg-white hover:text-black"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
