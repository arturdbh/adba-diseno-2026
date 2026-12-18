"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, MessageCircle } from "lucide-react";
import { Icon3D, Icon3DName, Icon3DVariant } from "@/components/Icon3D";
import { ParallaxHeroBanner } from "@/components/ParallaxHeroBanner";
import { useExperience } from "@/context/ExperienceProvider";
import { LiveText } from "@/context/SiteContentProvider";

/* ============================================================
   PORTADA PRINCIPAL — HERO PARALLAX + 8 CAJAS DEL MISMO TAMAÑO
   Orden oficial: Diseño, Web, Impresión, DTF UV, DTF Textil,
                  Promos, Soporte PC y Asesor.
   ============================================================ */

const DIRECT_SERVICES: {
  title: string;
  short: string;
  badge: string;
  href: string;
  image: string;
  wa: string;
  icon: Icon3DName;
  variant: Icon3DVariant;
  accentHex: string;
  glowRgba: string;
}[] = [
  {
    title: "Diseño Gráfico",
    short: "Logotipos vectoriales, Manual Pantone, tarjetas mate/brillo, volantes y redes.",
    badge: "Identidad",
    href: "/estados/marca",
    image: "/images/rel-marca-1.jpg",
    wa: "Hola ADBA ad [Diseño Gráfico] Quiero cotizar logotipo, identidad o papelería.",
    icon: "palette",
    variant: "green_sky",
    accentHex: "#6bb34a",
    glowRgba: "rgba(107, 179, 74, 0.48)",
  },
  {
    title: "Páginas Web",
    short: "5 paquetes oficiales desde $3,500 MXN + IVA con Dominio, Hosting 1er año y demos.",
    badge: "Web MX",
    href: "/estados/web",
    image: "/images/rel-web-1.jpg",
    wa: "Hola ADBA ad [Páginas Web] Quiero información sobre los 5 paquetes de páginas web.",
    icon: "globe",
    variant: "sky_indigo",
    accentHex: "#56b4e9",
    glowRgba: "rgba(86, 180, 233, 0.48)",
  },
  {
    title: "Impresión Digital",
    short: "Konica Minolta a todo color de 33×48 cm hasta 33×120 cm en couché y adhesivo.",
    badge: "33 a 120 cm",
    href: "/estados/impresion",
    image: "/images/rel-impresion-1.jpg",
    wa: "Hola ADBA ad [Impresión Digital] Quiero cotizar impresión Konica Minolta de 33 a 120 cm.",
    icon: "printer",
    variant: "orange_gold",
    accentHex: "#f58220",
    glowRgba: "rgba(245, 130, 32, 0.48)",
  },
  {
    title: "DTF UV",
    short: "Barniz brillante relieve 3D en termos, tazas, vasos, plumas y acrílico · Probador.",
    badge: "Relieve 3D",
    href: "/estados/uv",
    image: "/images/rel-uv-1.jpg",
    wa: "Hola ADBA ad [DTF UV] Quiero cotizar estampado DTF UV 3D en artículos rígidos.",
    icon: "cube",
    variant: "violet_magenta",
    accentHex: "#e11d74",
    glowRgba: "rgba(225, 29, 116, 0.48)",
  },
  {
    title: "DTF Textil",
    short: "Playeras, gorras, mandiles, sudaderas y tote bags en colores · Probador en vivo.",
    badge: "Textil HD",
    href: "/estados/textil",
    image: "/images/rel-textil-1.jpg",
    wa: "Hola ADBA ad [DTF Textil] Quiero cotizar playeras, gorras, mandiles o metros DTF.",
    icon: "shirt",
    variant: "crimson_magenta",
    accentHex: "#e52521",
    glowRgba: "rgba(229, 37, 33, 0.48)",
  },
  {
    title: "Promocionales",
    short: "Termos insulados, tazas cerámicas/mágicas, libretas curpiel, plumas y USBs.",
    badge: "Con tu logo",
    href: "/estados/promocionales",
    image: "/images/rel-promos-1.jpg",
    wa: "Hola ADBA ad [Promocionales] Quiero cotizar artículos promocionales con mi logo.",
    icon: "gift",
    variant: "gold_amber",
    accentHex: "#f7c624",
    glowRgba: "rgba(247, 198, 36, 0.48)",
  },
  {
    title: "Soporte PC",
    short: "Programas de diseño, arquitectura y oficina, formateo, virus, SSD y RAM.",
    badge: "Soporte PC",
    href: "/estados/soporte",
    image: "/images/rel-soporte-1.jpg",
    wa: "Hola ADBA ad [Soporte PC] Necesito soporte técnico, programas o actualización SSD/RAM.",
    icon: "wrench",
    variant: "emerald_cyan",
    accentHex: "#56b4e9",
    glowRgba: "rgba(56, 189, 248, 0.48)",
  },
  {
    title: "Asesoría & Precios",
    short: "Consulta precios al instante, recibe diagnóstico o habla directo con nuestro taller.",
    badge: "Atención 24/7",
    href: "/estados/asesor",
    image: "/images/rel-web-3.jpg",
    wa: "Hola ADBA ad [Asesoría] Quiero orientación y precios para mi proyecto.",
    icon: "compass",
    variant: "spectrum",
    accentHex: "#e11d74",
    glowRgba: "rgba(124, 58, 237, 0.48)",
  },
];

export function LivingHero() {
  const { trackWhatsappClick } = useExperience();

  return (
    <section
      id="top"
      className="relative pb-14 pt-6 text-[#f5f5f7] lg:pb-20 lg:pt-8"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* IMPACTFUL SCROLL-PARALLAX CAPITAL HERO */}
        <ParallaxHeroBanner
          image="/images/real-marca-hero.jpg"
          imageAlt="ADBA ad — Diseño, Impresión Digital Konica Minolta, DTF, Promocionales, Soporte PC y Web"
          showLogo
          accentHex="#56b4e9"
          glowRgba="rgba(124, 58, 237, 0.45)"
          title={
            <>
              <LiveText
                id="home.hero.title1"
                fallback="Tu marca, tus productos y tu web."
                label="Hero Principal · Primera línea"
              />{" "}
              <LiveText
                id="home.hero.title2"
                fallback="Todo en un lugar."
                className="adba-spectrum-text"
                label="Hero Principal · Frase resaltada"
              />
            </>
          }
          subtitle={
            <LiveText
              id="home.hero.subtitle"
              fallback="Diseño Gráfico, Impresión Digital Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales, Soporte PC y Páginas Web MX."
              multiline
              label="Hero Principal · Subtítulo"
            />
          }
          actions={
            <>
              <a
                href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%20%5BConsulta%20General%5D%20Quiero%20cotizar%20un%20proyecto%20para%20mi%20negocio."
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackWhatsappClick}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-bold text-[#042411] shadow-[0_12px_30px_-6px_rgba(37,211,102,0.6)] transition hover:brightness-110 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Atención por WhatsApp</span>
              </a>

              <a
                href="#servicios-directos"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs font-semibold text-white backdrop-blur-xl transition hover:bg-white/20 sm:text-sm"
              >
                <span>Ver servicios</span>
                <ChevronRight className="h-4 w-4" />
              </a>
            </>
          }
        />

        {/* SYMMETRICAL 4x2 EQUAL-SIZED SERVICE CARDS */}
        <div id="servicios-directos" className="mt-12">
          <p className="text-xs font-semibold text-[#56b4e9]">
            <LiveText
              id="home.services.eyebrow"
              fallback="Directo a lo que necesitas"
              label="Sección Servicios · Etiqueta superior"
            />
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            <LiveText
              id="home.services.title"
              fallback="¿Qué necesitas hoy?"
              label="Sección Servicios · Título"
            />
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DIRECT_SERVICES.map((svc, idx) => (
            <div
              key={svc.title}
              style={
                {
                  "--card-glow": svc.glowRgba,
                } as React.CSSProperties
              }
              className="apple-glass group flex h-full flex-col justify-between overflow-hidden rounded-[26px] transition duration-300 hover:-translate-y-1.5"
            >
              <Link href={svc.href} className="block">
                <div className="relative h-44 overflow-hidden bg-black">
                  <img
                    src={svc.image}
                    alt={svc.title}
                    width={1200}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />

                  <span
                    className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md"
                    style={{ color: svc.accentHex }}
                  >
                    {svc.badge}
                  </span>

                  <div className="absolute bottom-3 left-3.5 flex items-end gap-3">
                    <Icon3D name={svc.icon} variant={svc.variant} size="sm" />
                    <h3 className="font-display pb-0.5 text-base font-semibold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                      <LiveText
                        id={`home.card.${idx}.title`}
                        fallback={svc.title}
                        label={`Tarjeta ${svc.title} · Título`}
                      />
                    </h3>
                  </div>
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-4 pt-3.5">
                <p className="text-xs leading-relaxed text-white/75">
                  <LiveText
                    id={`home.card.${idx}.short`}
                    fallback={svc.short}
                    multiline
                    label={`Tarjeta ${svc.title} · Descripción`}
                  />
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/12 pt-3">
                  <a
                    href={`https://wa.me/525583938608?text=${encodeURIComponent(
                      svc.wa
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackWhatsappClick}
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/15 bg-white/12 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#042411]"
                  >
                    <MessageCircle className="h-3 w-3" />
                    <span>Cotizar</span>
                  </a>

                  <Link
                    href={svc.href}
                    className="inline-flex min-h-[32px] items-center gap-0.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition hover:bg-white/10 hover:brightness-125"
                    style={{ color: svc.accentHex }}
                  >
                    <span>Ver más</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
