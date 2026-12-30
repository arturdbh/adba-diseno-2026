"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { LiveText } from "@/context/SiteContentProvider";
import { PwaInstallButton } from "@/components/MobileAppShell";
import { trackAdbaEvent } from "@/lib/analytics-client";
import { useScrolled } from "@/lib/editorial-hooks";

/* ============================================================
   ARTSTOCK DARK FOOTER — LIMPIO SIN WHATSAPP
   Última línea: "Diseñado por: ADBA Diseño 2027  Todos los derechos reservados."
   ============================================================ */

export function LeadFooter() {
  const [mapOpen, setMapOpen] = useState(false);
  const showBackToTop = useScrolled(600);

  return (
    <footer
      id="faq-map"
      className="relative border-t border-[#c8e0f8]/[0.1] bg-[#0a1019]/90 text-[#f4f8fd] backdrop-blur-xl"
    >
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Volver al inicio"
        className={`fixed bottom-[86px] left-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#c8e0f8]/18 bg-[#131e2e]/85 text-white shadow-lg backdrop-blur-xl transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#7dd3fc]/60 hover:bg-[#f1f7ff] hover:text-[#0a1019] md:bottom-5 md:left-5 ${
          showBackToTop
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <img
              src="/images/adba-logo.png"
              alt="ADBA ad"
              width={512}
              height={198}
              className="h-9 w-auto self-start object-contain sm:self-auto"
            />
            <div>
              <p className="font-display text-base font-bold text-[#f4f8fd]">
                <LiveText
                  id="footer.company"
                  fallback="Arte Digital Impresión Digital y Pre-prensa"
                  label="Pie de Página · Nombre del taller"
                />
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#9aa9bc]">
                <MapPin className="h-3.5 w-3.5 text-[#7dd3fc]" />
                <LiveText
                  id="footer.address"
                  fallback="José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX · Lun a Vie 11:00 am – 6:30 pm"
                  label="Pie de Página · Dirección y horario"
                />
                <button
                  type="button"
                  onClick={() => setMapOpen((v) => !v)}
                  aria-expanded={mapOpen}
                  className="ml-1 inline-flex min-h-[30px] items-center rounded-full px-2 py-1 font-semibold text-[#7dd3fc] hover:bg-white/10 hover:underline"
                >
                  {mapOpen ? "Ocultar mapa" : "Ver mapa ›"}
                </button>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="tel:+525583938608"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#f4f8fd] backdrop-blur-xl transition hover:border-[#38bdf8]/60 hover:bg-white/[0.08]"
            >
              <Phone className="h-3.5 w-3.5 text-[#7dd3fc]" />
              <span>55 8393 8608</span>
            </a>

            <a
              href="mailto:artur@adbadiseno.com"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#f4f8fd] backdrop-blur-xl transition hover:border-[#38bdf8]/60 hover:bg-white/[0.08]"
            >
              <Mail className="h-3.5 w-3.5 text-[#7dd3fc]" />
              <span>artur@adbadiseno.com</span>
            </a>

            <a
              href="https://www.facebook.com/adbadiseno"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAdbaEvent("social_click", "facebook")}
              aria-label="Facebook de ADBA Diseño"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#f4f8fd] backdrop-blur-xl transition hover:border-[#38bdf8]/60 hover:bg-white/[0.08]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5 text-[#7dd3fc]"
              >
                <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.1H7.6v3h2.6V21h3.3z" />
              </svg>
              <span>Facebook</span>
            </a>

            <a
              href="https://www.instagram.com/arturdbh/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAdbaEvent("social_click", "instagram")}
              aria-label="Instagram de ADBA Diseño"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#f4f8fd] backdrop-blur-xl transition hover:border-[#38bdf8]/60 hover:bg-white/[0.08]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 text-[#7dd3fc]"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <span>Instagram</span>
            </a>

            <a
              href="https://www.tiktok.com/@arturodbh"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAdbaEvent("social_click", "tiktok")}
              aria-label="TikTok de ADBA Diseño"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#f4f8fd] backdrop-blur-xl transition hover:border-[#38bdf8]/60 hover:bg-white/[0.08]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5 text-[#7dd3fc]"
              >
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V8.89a6.33 6.33 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.8a8.28 8.28 0 0 0 4.84 1.56V6.91a4.85 4.85 0 0 1-1.08-.22z" />
              </svg>
              <span>TikTok</span>
            </a>

            <PwaInstallButton />
          </div>
        </div>

        {/* Expandable Col. Obrera Map */}
        <AnimatePresence>
          {mapOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#111a27] p-2"
            >
              <div className="relative h-[300px] w-full overflow-hidden rounded-xl">
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    filter:
                      "invert(92%) hue-rotate(180deg) brightness(94%) contrast(92%) saturate(85%)",
                  }}
                >
                  <iframe
                    title="Mapa de Arte Digital Impresión Digital y Pre-prensa Col. Obrera CDMX"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3762.9402728005994!2d-99.14186252611522!3d19.414986441245766!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85d1fedc7308c605%3A0x110c50c43fb7f163!2sArte%20Digital%20Impresi%C3%B3n%20Digital%20y%20Pre-prensa!5e0!3m2!1ses!2smx!4v1787556134761!5m2!1ses!2smx"
                    width="100%"
                    height="100%"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      border: 0,
                      display: "block",
                    }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Institutional Links & Bottom Copyright Line */}
        <div className="mt-8 border-t border-white/[0.08] pb-20 pt-6 text-center text-xs text-[#9aa9bc] md:pb-0">
          <nav
            aria-label="Enlaces institucionales y legales"
            className="mb-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#9aa9bc]"
          >
            <Link href="/about/" className="transition hover:text-white hover:underline">
              Acerca de
            </Link>
            <Link href="/contacto/" className="transition hover:text-white hover:underline">
              Contacto
            </Link>
            <Link href="/privacidad/" className="transition hover:text-white hover:underline">
              Política de privacidad
            </Link>
            <Link href="/aviso-legal/" className="transition hover:text-white hover:underline">
              Aviso legal
            </Link>
          </nav>
          <LiveText
            id="footer.copyright"
            fallback="Diseñado por: ADBA Diseño 2027  Todos los derechos reservados."
            label="Pie de Página · Derechos de autor"
          />
        </div>
      </div>
    </footer>
  );
}
