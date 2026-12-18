"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  MessageCircle,
} from "lucide-react";

/* ============================================================
   PORTAFOLIO INTERACTIVO DE PÁGINAS WEB — 5 SITIOS DEMO COMPLETOS
   Cada botón "Abrir Sitio Demo" navega a una aplicación web real,
   completa y funcional creada específicamente para cada paquete.
   ============================================================ */

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function channelLuminance(value: number): number {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexColor(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function readableTextOn(background: string): string {
  return contrastRatio(background, "#000000") >=
    contrastRatio(background, "#ffffff")
    ? "#000000"
    : "#ffffff";
}

function readableAccentOnDark(accent: string): string {
  let [r, g, b] = parseHexColor(accent);
  for (let i = 0; i < 20; i++) {
    const hex = `#${[r, g, b]
      .map((v) => Math.round(v).toString(16).padStart(2, "0"))
      .join("")}`;
    if (contrastRatio(hex, "#000000") >= 4.5) return hex;
    r += (255 - r) * 0.15;
    g += (255 - g) * 0.15;
    b += (255 - b) * 0.15;
  }
  return "#ffffff";
}

interface WebDemoProject {
  id: "inicial" | "wordpress" | "pyme_ia" | "tienda" | "medida";
  href: string;
  packageName: string;
  price: string;
  clientName: string;
  domain: string;
  accent: string;
  glowRgba: string;
  coverImage: string;
  summary: string;
  interactiveTip: string;
  highlights: string[];
}

const WEB_DEMOS: WebDemoProject[] = [
  {
    id: "inicial",
    href: "/demos/inicial",
    packageName: "Paquete Inicial / Emprendedor",
    price: "$3,500 + IVA",
    clientName: "Clínica Dental Sonrisa CDMX",
    domain: "sonrisacdmx.com",
    accent: "#56b4e9",
    glowRgba: "rgba(86, 180, 233, 0.45)",
    coverImage: "/images/rel-web-1.jpg",
    summary:
      "Landing page directa de 1 sección optimizada para móvil con selector de tratamientos y agendador real de citas.",
    interactiveTip: "Prueba agendar una cita real con folio automático",
    highlights: ["1 Sección de conversión", "Agenda interactiva", "WhatsApp + SSL"],
  },
  {
    id: "wordpress",
    href: "/demos/wordpress",
    packageName: "Gestor Autoadministrable WordPress",
    price: "$5,500 + IVA",
    clientName: "Noma Arquitectura & Remodelación",
    domain: "nomaarquitectura.com",
    accent: "#6bb34a",
    glowRgba: "rgba(107, 179, 74, 0.45)",
    coverImage: "/images/rel-web-3.jpg",
    summary:
      "Sitio autoadministrable con portafolio filtrable, blog SEO y modo editor CMS para cambiar textos sin programar.",
    interactiveTip: "Prueba el Editor CMS en vivo y el portafolio filtrable",
    highlights: ["Editor autoadministrable", "Blog + Obras", "SEO incluido"],
  },
  {
    id: "pyme_ia",
    href: "/demos/pyme_ia",
    packageName: "Paquete Completo / Pyme Pro con IA",
    price: "$7,500 + IVA",
    clientName: "Café Aurora · Tostadores CDMX",
    domain: "cafeaurora.com",
    accent: "#e11d74",
    glowRgba: "rgba(225, 29, 116, 0.48)",
    coverImage: "/images/rel-web-1.jpg",
    summary:
      "Sitio multi-sección de 5 pestañas con menú filtrable y Agente de Inteligencia Artificial en vivo 24/7.",
    interactiveTip: "Chatea en tiempo real con el Agente IA de Café Aurora",
    highlights: ["5 Secciones completas", "Agente IA 24/7", "Menú interactivo"],
  },
  {
    id: "tienda",
    href: "/demos/tienda",
    packageName: "Tienda Virtual Pyme",
    price: "$10,500 + IVA",
    clientName: "Kova Streetwear MX",
    domain: "kovamx.com",
    accent: "#f58220",
    glowRgba: "rgba(245, 130, 32, 0.48)",
    coverImage: "/images/rel-web-2.jpg",
    summary:
      "Tienda en línea completa con buscador, tallas, carrito lateral, barra de envío gratis y cupón ADBA10.",
    interactiveTip: "Agrega prendas al carrito y aplica el cupón ADBA10",
    highlights: ["Carrito funcional", "Cupón 10% OFF", "Checkout Stripe / MP"],
  },
  {
    id: "medida",
    href: "/demos/medida",
    packageName: "Shopify / Sistemas a Medida",
    price: "Desde $14,500 + IVA",
    clientName: "ReservaPro · Casa Aura Boutique Spa",
    domain: "reservapro.mx",
    accent: "#7c3aed",
    glowRgba: "rgba(124, 58, 237, 0.48)",
    coverImage: "/images/rel-web-3.jpg",
    summary:
      "Sistema web personalizado con motor de tarifas dinámico por suite, noches, huéspedes, extras y desglose fiscal.",
    interactiveTip: "Cotiza noches, suites y extras con cálculo de IVA en vivo",
    highlights: ["Cotizador dinámico", "Reservaciones + Folio", "A tu medida"],
  },
];

export function WebPortfolioShowcase() {
  const handleQuoteDemo = (demo: WebDemoProject) => {
    const msg = `Hola ADBA ad [Páginas Web] Vi el sitio demo "${demo.clientName}" del ${demo.packageName} (${demo.price}) y quiero una página similar para mi negocio.`;
    window.open(
      `https://wa.me/525583938608?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section className="mt-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#56b4e9]">
            Portafolio Funcional · 5 Sitios Demo Reales
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Abre y navega un sitio completo por cada paquete.
          </h2>
        </div>
        <span className="text-xs text-white/60">
          Todos los sitios demo son 100% interactivos (agenda, carrito, IA y cotizador)
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {WEB_DEMOS.map((demo) => (
          <div
            key={demo.id}
            style={{ "--card-glow": demo.glowRgba } as React.CSSProperties}
            className="apple-glass group flex flex-col justify-between overflow-hidden rounded-[28px] transition duration-300 hover:-translate-y-1.5"
          >
            <div>
              {/* Browser Chrome Header */}
              <div className="flex items-center justify-between border-b border-white/10 bg-black/60 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <span className="font-mono text-[10px] text-white/55">
                  https://{demo.domain}
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[9px] font-bold"
                  style={{
                    backgroundColor: demo.accent,
                    color: readableTextOn(demo.accent),
                  }}
                >
                  {demo.price}
                </span>
              </div>

              <Link href={demo.href} className="block">
                <div className="relative h-44 overflow-hidden bg-black">
                  <img
                    src={demo.coverImage}
                    alt={demo.clientName}
                    width={1200}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: readableAccentOnDark(demo.accent) }}
                    >
                      {demo.packageName}
                    </span>
                    <h3 className="font-display mt-0.5 flex items-center gap-1 text-lg font-semibold text-white">
                      <span>{demo.clientName}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 opacity-75 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </h3>
                  </div>
                </div>
              </Link>

              <div className="p-5 pb-3">
                <p className="text-xs leading-relaxed text-white/75">
                  {demo.summary}
                </p>
                <p
                  className="mt-2.5 text-[11px] font-semibold"
                  style={{ color: readableAccentOnDark(demo.accent) }}
                >
                  ★ {demo.interactiveTip}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {demo.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1 rounded-full border border-white/14 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium text-white/85"
                    >
                      <Check className="h-2.5 w-2.5 text-emerald-400" />
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-white/10 p-5 pt-3.5">
              <Link
                href={demo.href}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-black transition hover:brightness-95"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Abrir Sitio Demo</span>
              </Link>

              <button
                type="button"
                onClick={() => handleQuoteDemo(demo)}
                className="inline-flex items-center justify-center gap-1 rounded-full bg-[#25D366] px-3.5 py-2.5 text-xs font-bold text-[#042411] transition hover:brightness-110"
                title="Cotizar un sitio como este"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Cotizar</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
