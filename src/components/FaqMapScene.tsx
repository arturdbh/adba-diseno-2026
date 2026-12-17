"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import { LiveText } from "@/context/SiteContentProvider";

/* ============================================================
   PREGUNTAS Y RESPUESTAS + MAPA GOOGLE CON "CÓMO LLEGAR"
   Sección final de la página principal sobre fondo #000000 + orbes.
   ============================================================ */

const ADBA_FAQS = [
  {
    id: "faq-servicios",
    question: "¿Qué servicios ofrecen actualmente en ADBA ad?",
    answer:
      "Trabajamos 7 líneas especializadas en Col. Obrera, CDMX: Diseño Gráfico, Impresión Digital en Konica Minolta (de 33 hasta 120 cm a todo color), DTF UV con relieve 3D para rígidos, DTF Textil para playeras/gorras/mandiles/sudaderas/tote bags, Artículos Promocionales, Soporte & Programas PC y Páginas Web en México.",
  },
  {
    id: "faq-konica",
    question: "¿Qué formatos imprimen en Impresión Digital Konica Minolta?",
    answer:
      "Imprimimos en prensa digital profesional Konica Minolta a todo color desde tamaño carta y tabloide rebasado (33 × 48 cm) hasta formatos largos panorámicos de 33 × 120 cm en couché, sulfatada, opalina y adhesivos con calidad fotográfica.",
  },
  {
    id: "faq-dtfuv",
    question: "¿Sobre qué objetos rígidos se puede aplicar DTF UV?",
    answer:
      "El DTF UV lleva barniz brillante en relieve 3D sin necesidad de calor ni planchado. Se adhiere con máxima resistencia al agua sobre termos de acero, tazas, vasos de cristal, plumas metálicas, madera, acrílico, libretas y envases.",
  },
  {
    id: "faq-dtftextil",
    question: "¿El DTF Textil funciona en playeras, gorras y mandiles de colores?",
    answer:
      "Sí. Usamos tinta de alta cobertura con base blanca y poliamida elástica de tacto suave para playeras, gorras, mandiles, sudaderas y tote bags en negro, blanco y colores (algodón 100%, poliéster o mezclilla). Disponible por metro lineal o pieza maquilada.",
  },
  {
    id: "faq-archivos",
    question: "¿En qué formato debo enviar mi logotipo o archivo?",
    answer:
      "Lo ideal son vectores (AI, PDF, SVG, EPS) o PNG con fondo transparente a 300 DPI. Si solo tienes imagen JPG o tu archivo trae fondo blanco, nosotros te apoyamos a limpiarlo o vectorizarlo antes de producir.",
  },
  {
    id: "faq-pagos",
    question: "¿Cuáles son los tiempos de entrega y forma de pago?",
    answer:
      "La producción regular se entrega en 24 a 48 horas hábiles en nuestra planta de Col. Obrera, CDMX. Trabajamos con 50% de anticipo al autorizar tu diseño y 50% al entregar. Las cotizaciones tienen vigencia de 15 días naturales.",
  },
];

const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=19.4149864,-99.1418625&destination_place_id=ChIJBcYIc9z-0YURY_G7P8RQDBE";

export function FaqMapScene() {
  const [openId, setOpenId] = useState<string>(ADBA_FAQS[0].id);
  const [mapMode, setMapMode] = useState<"dark" | "satellite">("dark");

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ADBA_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section id="faq" className="relative scroll-mt-24 py-16 text-[#f5f5f7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* PREGUNTAS Y RESPUESTAS */}
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#56b4e9]">
                Preguntas y Respuestas
              </p>
              <h2 className="font-display mt-1 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                <LiveText
                  id="home.faq.title"
                  fallback="Resuelve tus dudas en segundos."
                  label="FAQ · Título"
                />
              </h2>
            </div>

            <a
              href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%20%5BConsulta%20General%5D%20Tengo%20una%20pregunta%20sobre%20sus%20servicios."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white backdrop-blur-xl transition hover:border-[#25D366] hover:bg-[#25D366]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>¿Otra duda? Escríbenos</span>
            </a>
          </div>

          <div className="space-y-3.5">
            {ADBA_FAQS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  style={
                    {
                      "--card-glow": isOpen
                        ? "rgba(86, 180, 233, 0.42)"
                        : "rgba(124, 58, 237, 0.25)",
                    } as React.CSSProperties
                  }
                  className="apple-glass overflow-hidden rounded-[22px] transition"
                >
                  <button
                    id={`btn-${item.id}`}
                    type="button"
                    onClick={() => setOpenId(isOpen ? "" : item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`panel-${item.id}`}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-white">
                      <LiveText
                        id={`faq.${item.id}.q`}
                        fallback={item.question}
                        label={`Pregunta ${item.id}`}
                      />
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#56b4e9] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    id={`panel-${item.id}`}
                    role="region"
                    aria-labelledby={`btn-${item.id}`}
                    hidden={!isOpen}
                    className="border-t border-white/12 px-6 pb-5 pt-3.5 text-xs leading-relaxed text-white/75 sm:text-sm"
                  >
                    <LiveText
                      id={`faq.${item.id}.a`}
                      fallback={item.answer}
                      multiline
                      label={`Respuesta ${item.id}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* UBICACIÓN GOOGLE MAPS TEMA OSCURO + 100% ANCHO EN MÓVIL */}
        <div id="ubicacion" className="mx-auto mt-16 max-w-4xl scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#56b4e9]">
                <MapPin className="h-3.5 w-3.5" />
                Visítanos en Col. Obrera, CDMX
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                <LiveText
                  id="map.company"
                  fallback="Arte Digital Impresión Digital y Pre-prensa"
                  label="Mapa · Nombre del taller"
                />
              </h2>
              <p className="mt-1 text-xs text-white/70">
                <LiveText
                  id="map.address"
                  fallback="José T. Cuellar 79A Local H, Col. Obrera, 06800, Cuauhtémoc, CDMX"
                  label="Mapa · Dirección"
                />
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-white/15 bg-black/70 p-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setMapMode("dark")}
                  className={`rounded-full px-3 py-1 font-semibold transition ${
                    mapMode === "dark"
                      ? "bg-white text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  Mapa Oscuro
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode("satellite")}
                  className={`rounded-full px-3 py-1 font-semibold transition ${
                    mapMode === "satellite"
                      ? "bg-white text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  Satélite 3D
                </button>
              </div>

              <a
                href={GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="adba-spectrum-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Cómo llegar</span>
              </a>
            </div>
          </div>

          <div className="w-full rounded-[26px] border border-white/20 bg-white/[0.06] p-2.5 shadow-[0_0_28px_-6px_rgba(86,180,233,0.35),0_24px_48px_-20px_rgba(0,0,0,0.85)]">
            <div className="relative h-[280px] w-full overflow-hidden rounded-[18px] border border-white/14 bg-[#0b0d12] sm:h-[320px]">
              <div
                style={
                  mapMode === "dark"
                    ? {
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        filter:
                          "invert(92%) hue-rotate(180deg) brightness(94%) contrast(92%) saturate(85%)",
                      }
                    : {
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                      }
                }
              >
                <iframe
                  key={mapMode}
                  title="Mapa de Arte Digital Impresión Digital y Pre-prensa Col. Obrera CDMX"
                  src={
                    mapMode === "dark"
                      ? "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1881.47!2d-99.1418625!3d19.4149864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85d1fedc7308c605%3A0x110c50c43fb7f163!2sArte%20Digital%20Impresi%C3%B3n%20Digital%20y%20Pre-prensa!5e0!3m2!1ses!2smx!4v1787556134761!5m2!1ses!2smx"
                      : "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d940.735!2d-99.1418625!3d19.4149864!2m3!1f35!2f45!3f0!3m2!1i1024!2i768!4f35!3m3!1m2!1s0x85d1fedc7308c605%3A0x110c50c43fb7f163!2sArte%20Digital%20Impresi%C3%B3n%20Digital%20y%20Pre-prensa!5e1!3m2!1ses!2smx!4v1787556134761!5m2!1ses!2smx"
                  }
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

            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black/55 px-3.5 py-2.5 text-[11px] text-white/85">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#56b4e9]" />
                <span>José T. Cuellar 79A Local H, Col. Obrera</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black/55 px-3.5 py-2.5 text-[11px] text-white/85">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#f7c624]" />
                <span>Lun a Sáb · 09:00 a 19:00 hrs</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black/55 px-3.5 py-2.5 text-[11px] text-white/85">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#6bb34a]" />
                <span>Tel / WhatsApp: 55 8393 8608</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
