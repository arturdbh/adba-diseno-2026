"use client";

import React, { useState } from "react";
import {
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import { LiveText } from "@/context/SiteContentProvider";
import { FloatingStudioArtifact } from "@/components/editorial/FloatingStudioArtifact";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";

/* ============================================================
   PREGUNTAS Y RESPUESTAS (ESTILO ARTSTOCK + / ×) + MAPA OSCURO
   - Layout limpio de 2 columnas con acordeón de líneas finas y
     botón circular + que gira y se llena de #38bdf8 al abrir.
   - Mapa Google 100% ancho en móvil con selector Oscuro / Satélite 3D.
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
    <section
      id="faq"
      className="relative border-t border-white/[0.08] py-20 text-[#f4f8fd]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ARTSTOCK 2-COLUMN FAQ ACCORDION (+ / × ANIMATED CIRCLE) */}
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <p className="as-kicker">Preguntas y Respuestas</p>
            <h2 className="font-display mt-2.5 text-2xl font-extrabold uppercase leading-[1.02] tracking-[-0.03em] text-[#f4f8fd] sm:text-3xl lg:text-[2.35rem]">
              <LiveText
                id="home.faq.title"
                fallback="Resuelve tus dudas en segundos."
                label="FAQ · Título"
              />
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#9aa9bc]">
              Todo lo esencial sobre tiempos de entrega, archivos, prensa Konica
              Minolta, DTF y pagos claros en nuestro taller de Col. Obrera.
            </p>

            <a
              href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%20%5BConsulta%20General%5D%20Tengo%20una%20pregunta%20sobre%20sus%20servicios."
              target="_blank"
              rel="noopener noreferrer"
              className="as-btn-primary mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#0a1019]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>¿Otra duda? Escríbenos por WhatsApp</span>
            </a>

            {/* Photorealistic 3D Spatial Glass Web Display Render */}
            <FloatingStudioArtifact
              src="/images/prod3d-web-glass.webp"
              alt="Interfaz web espacial en cristal 3D diseñada por ADBA Diseño"
              width={640}
              height={538}
              label="Diseño Web MX · Cristal Espacial"
              className="mt-10 hidden w-64 lg:flex"
              travel={16}
            />
          </div>

          <div className="lg:col-span-7">
            <ParallaxCard distance={16}>
            <div className="apple-glass rounded-[24px] px-5 py-2 sm:px-7">
              {ADBA_FAQS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div
                    key={item.id}
                    className="border-b border-white/[0.08] last:border-b-0 transition-colors"
                  >
                    <button
                      id={`btn-${item.id}`}
                      type="button"
                      onClick={() => setOpenId(isOpen ? "" : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`panel-${item.id}`}
                      className="group flex w-full items-center justify-between gap-5 py-6 text-left"
                    >
                      <span className="font-display text-base font-semibold tracking-[-0.015em] text-[#f4f8fd] transition-colors group-hover:text-white sm:text-lg">
                        <LiveText
                          id={`faq.${item.id}.q`}
                          fallback={item.question}
                          label={`Pregunta ${item.id}`}
                        />
                      </span>

                      {/* ArtStock Circular + / - Animated Indicator */}
                      <span
                        aria-hidden="true"
                        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isOpen
                            ? "rotate-180 border-[#38bdf8] bg-[#f1f7ff] text-[#0a1019] shadow-[0_0_12px_-4px_rgba(125,211,252,0.45)]"
                            : "border-white/15 bg-transparent text-[#f4f8fd] group-hover:border-white/35"
                        }`}
                      >
                        <span className="block h-[1.5px] w-3 bg-current" />
                        <span
                          className={`absolute h-[1.5px] w-3 bg-current transition-transform duration-300 ${
                            isOpen ? "rotate-0" : "rotate-90"
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      id={`panel-${item.id}`}
                      role="region"
                      aria-labelledby={`btn-${item.id}`}
                      hidden={!isOpen}
                      className="pb-6 pr-8 text-sm leading-relaxed text-[#9aa9bc]"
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
            </ParallaxCard>
          </div>
        </div>

        {/* UBICACIÓN GOOGLE MAPS TEMA OSCURO + 100% ANCHO EN MÓVIL */}
        <div
          id="ubicacion"
          className="mt-20 border-t border-white/[0.08] pt-16"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="as-kicker">Visítanos en Col. Obrera, CDMX</p>
              <h2 className="font-display mt-2 text-xl font-extrabold uppercase tracking-[-0.025em] text-[#f4f8fd] sm:text-3xl">
                <LiveText
                  id="map.company"
                  fallback="Arte Digital Impresión Digital y Pre-prensa"
                  label="Mapa · Nombre del taller"
                />
              </h2>
              <p className="mt-1.5 text-xs text-[#9aa9bc] sm:text-sm">
                <LiveText
                  id="map.address"
                  fallback="José T. Cuellar 79A Local H, Col. Obrera, 06800, Cuauhtémoc, CDMX"
                  label="Mapa · Dirección"
                />
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-full border border-white/12 bg-[#111a27] p-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setMapMode("dark")}
                  className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                    mapMode === "dark"
                      ? "bg-[#f1f7ff] text-[#0a1019]"
                      : "text-[#9aa9bc] hover:text-white"
                  }`}
                >
                  Mapa Oscuro
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode("satellite")}
                  className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                    mapMode === "satellite"
                      ? "bg-[#f1f7ff] text-[#0a1019]"
                      : "text-[#9aa9bc] hover:text-white"
                  }`}
                >
                  Satélite 3D
                </button>
              </div>

              <a
                href={GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="as-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Cómo llegar</span>
              </a>
            </div>
          </div>

          <ParallaxCard distance={14}>
          <div className="apple-glass w-full rounded-[24px] p-2.5">
            <div className="relative h-[280px] w-full overflow-hidden rounded-[18px] border border-[#c8e0f8]/16 bg-[#0a1019] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:h-[330px]">
              <div
                style={
                  mapMode === "dark"
                    ? {
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        filter:
                          "invert(94%) hue-rotate(196deg) brightness(76%) contrast(108%) saturate(145%)",
                      }
                    : {
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        filter: "brightness(92%) contrast(106%) saturate(108%)",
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
              {/* Subtle Midnight-Slate & Glacier-Ice atmospheric frame blend */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[18px]"
                style={{
                  background:
                    mapMode === "dark"
                      ? "radial-gradient(ellipse at center, transparent 58%, rgba(10, 16, 25, 0.52) 100%)"
                      : "radial-gradient(ellipse at center, transparent 68%, rgba(10, 16, 25, 0.35) 100%)",
                  boxShadow: "inset 0 0 0 1px rgba(125, 211, 252, 0.14)",
                }}
              />
            </div>

            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0a1019] px-3.5 py-2.5 text-xs text-[#f4f8fd]/85">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                <span>José T. Cuellar 79A Local H, Col. Obrera</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0a1019] px-3.5 py-2.5 text-xs text-[#f4f8fd]/85">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                <span>Lun a Vie · 11:00 am a 6:30 pm</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0a1019] px-3.5 py-2.5 text-xs text-[#f4f8fd]/85">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                <span>Tel / WhatsApp: 55 8393 8608</span>
              </div>
            </div>
          </div>
          </ParallaxCard>
        </div>
      </div>
    </section>
  );
}
