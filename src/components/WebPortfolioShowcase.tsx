"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";

/* ============================================================
   PORTAFOLIO INTERACTIVO DE PÁGINAS WEB — 5 SITIOS DEMO COMPLETOS
   Integrado al lenguaje visual ArtStock (Obsidiana #111a27 + Carmesí #38bdf8).
   Sin texto encimado sobre imágenes, sin acentos arcoíris ni botones verdes.
   ============================================================ */

interface WebDemoProject {
  id: "inicial" | "wordpress" | "pyme_ia" | "tienda" | "medida";
  num: string;
  href: string;
  packageName: string;
  price: string;
  clientName: string;
  domain: string;
  coverImage: string;
  summary: string;
  interactiveTip: string;
  highlights: string[];
}

const WEB_DEMOS: WebDemoProject[] = [
  {
    id: "inicial",
    num: "01",
    href: "/demos/inicial",
    packageName: "Paquete Inicial / Emprendedor",
    price: "$3,500 + IVA",
    clientName: "Clínica Dental Sonrisa CDMX",
    domain: "sonrisacdmx.com",
    coverImage: "/images/demo-cover-inicial.jpg?v=3",
    summary:
      "Landing page directa de 1 sección optimizada para móvil con selector de tratamientos y agendador real de citas.",
    interactiveTip: "Prueba agendar una cita real con folio automático",
    highlights: ["1 Sección de conversión", "Agenda interactiva", "WhatsApp + SSL"],
  },
  {
    id: "wordpress",
    num: "02",
    href: "/demos/wordpress",
    packageName: "Gestor Autoadministrable WordPress",
    price: "$5,500 + IVA",
    clientName: "Noma Arquitectura & Remodelación",
    domain: "nomaarquitectura.com",
    coverImage: "/images/demo-cover-wordpress.jpg?v=3",
    summary:
      "Sitio autoadministrable con portafolio filtrable, blog SEO y modo editor CMS para cambiar textos sin programar.",
    interactiveTip: "Prueba el Editor CMS en vivo y el portafolio filtrable",
    highlights: ["Editor autoadministrable", "Blog + Obras", "SEO incluido"],
  },
  {
    id: "pyme_ia",
    num: "03",
    href: "/demos/pyme_ia",
    packageName: "Paquete Completo / Pyme Pro con IA",
    price: "$7,500 + IVA",
    clientName: "Café Aurora · Tostadores CDMX",
    domain: "cafeaurora.com",
    coverImage: "/images/demo-cover-pyme.jpg?v=3",
    summary:
      "Sitio multi-sección de 5 pestañas con menú filtrable y Agente de Inteligencia Artificial en vivo 24/7.",
    interactiveTip: "Chatea en tiempo real con el Agente IA de Café Aurora",
    highlights: ["5 Secciones completas", "Agente IA 24/7", "Menú interactivo"],
  },
  {
    id: "tienda",
    num: "04",
    href: "/demos/tienda",
    packageName: "Tienda Virtual Pyme",
    price: "$10,500 + IVA",
    clientName: "Kova Streetwear MX",
    domain: "kovamx.com",
    coverImage: "/images/demo-cover-tienda.jpg?v=3",
    summary:
      "Tienda en línea completa con buscador, tallas, carrito lateral, barra de envío gratis y cupón ADBA10.",
    interactiveTip: "Agrega prendas al carrito y aplica el cupón ADBA10",
    highlights: ["Carrito funcional", "Cupón 10% OFF", "Checkout Stripe / MP"],
  },
  {
    id: "medida",
    num: "05",
    href: "/demos/medida",
    packageName: "Shopify / Sistemas a Medida",
    price: "Desde $14,500 + IVA",
    clientName: "ReservaPro · Casa Aura Boutique Spa",
    domain: "reservapro.mx",
    coverImage: "/images/demo-cover-medida.jpg?v=3",
    summary:
      "Sistema web personalizado con motor de tarifas dinámico por suite, noches, huéspedes, extras y desglose fiscal.",
    interactiveTip: "Cotiza noches, suites y extras con cálculo de IVA en vivo",
    highlights: ["Cotizador dinámico", "Reservaciones + Folio", "A tu medida"],
  },
];

export function WebPortfolioShowcase() {
  const handleQuoteDemo = (demo: WebDemoProject) => {
    const msg = `Hola ADBA Diseño, vi el sitio demo "${demo.clientName}" del ${demo.packageName} (${demo.price}) y me gustaría cotizar uno similar para mi negocio.`;
    window.open(
      `https://wa.me/525583938608?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section className="mt-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7dd3fc]">
            Portafolio Funcional · 5 Sitios Demo Reales
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#f4f8fd] sm:text-3xl">
            Abre y navega un sitio completo por cada paquete.
          </h2>
        </div>
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#9aa9bc]">
          100% interactivos · Agenda, carrito, IA y cotizador
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {WEB_DEMOS.map((demo, idx) => (
          <ParallaxCard
            key={demo.id}
            distance={idx % 3 === 1 ? -14 : 18}
            className="h-full"
          >
          <div
            onPointerMove={handlePointerMove}
            className="as-spotlight-card group flex h-full flex-col justify-between overflow-hidden rounded-[22px] transition duration-300 hover:-translate-y-1 hover:border-[#38bdf8]/35"
          >
            <div>
              {/* Top Meta Strip (clean monospace, zero fake browser traffic lights) */}
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-black/35 px-4 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#7dd3fc]">
                    {demo.num}
                  </span>
                  <span className="truncate font-mono-tech text-[10px] text-[#9aa9bc]">
                    {demo.domain}
                  </span>
                </div>
                <span className="shrink-0 rounded-full border border-[#38bdf8]/40 bg-[#38bdf8]/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#bae6fd]">
                  {demo.price}
                </span>
              </div>

              {/* Clean 16:10 3D Preview — ZERO text overlapped on top */}
              <Link
                href={demo.href}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0a1019]"
              >
                <img
                  src={demo.coverImage}
                  alt={`${demo.clientName} — ${demo.packageName}`}
                  width={960}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0a1019]/80 text-[#f4f8fd] backdrop-blur-md transition group-hover:border-[#38bdf8] group-hover:bg-[#f1f7ff] group-hover:text-[#0a1019]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>

              {/* Dedicated Editorial Card Body below image */}
              <div className="p-5 pb-4">
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7dd3fc]">
                  {demo.packageName}
                </p>
                <Link href={demo.href} className="mt-1 block">
                  <h3 className="font-display text-lg font-bold tracking-tight text-[#f4f8fd] transition group-hover:text-white">
                    {demo.clientName}
                  </h3>
                </Link>

                <p className="mt-2 text-xs leading-relaxed text-[#9aa9bc]">
                  {demo.summary}
                </p>

                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-[#f4f8fd]/90">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                  <span>{demo.interactiveTip}</span>
                </p>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {demo.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1 rounded-full border border-white/[0.09] bg-[#162233] px-2.5 py-0.5 text-[10px] font-medium text-[#f4f8fd]/85"
                    >
                      <Check className="h-2.5 w-2.5 text-[#7dd3fc]" />
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Unified ArtStock Action Bar */}
            <div className="flex items-center gap-2 border-t border-white/[0.07] bg-black/35 p-4">
              <Link
                href={demo.href}
                className="as-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Abrir Demo</span>
              </Link>

              <button
                type="button"
                onClick={() => handleQuoteDemo(demo)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/14 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-[#f4f8fd] transition hover:border-[#38bdf8] hover:bg-[#f1f7ff]/15 hover:text-[#0a1019]"
                title="Cotizar un sitio como este por WhatsApp"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#7dd3fc]" />
                <span>Cotizar</span>
              </button>
            </div>
          </div>
          </ParallaxCard>
        ))}
      </div>
    </section>
  );
}
