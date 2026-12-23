"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, MessageCircle, Pause, Play } from "lucide-react";
import { Magnetic } from "@/components/editorial/MagneticButton";
import { useExperience } from "@/context/ExperienceProvider";
import { LiveText } from "@/context/SiteContentProvider";

/* ============================================================
   ARTSTOCK 5-CARD COLLECTIBLE 3D FAN DECK HERO — ADBA DISEÑO
   - 5 cartas coleccionables 3D en abanico (s1..s5) con:
     * Entrada repartida tipo baraja (deal)
     * Flotación orgánica independiente
     * Parallax de profundidad con el mouse (.as-par)
     * Inclinación 3D perspectiva por carta (.as-tilt) + brillo holográfico
     * Clic en carta lateral → la trae suavemente al centro (as-s3)
     * Clic en carta central → navega directo a esa página de servicio
   - Fondo con rejilla arquitectónica 64px, piso en perspectiva,
     esquinas tipo visor fotográfico y halo central magenta #ea0053.
   - Mantiene 100% los IDs de LiveText (home.hero.title1, title2, subtitle).
   ============================================================ */

interface DeckCardItem {
  id: string;
  num: string;
  name: string;
  tagline: string;
  ctaLabel: string;
  href: string;
  image: string;
  alt: string;
  accent: string;
}

const DECK_CARDS: DeckCardItem[] = [
  {
    id: "impresion",
    num: "01",
    name: "Konica",
    tagline: "Impresión 33–120 cm",
    ctaLabel: "Ir a Impresión Digital",
    href: "/estados/impresion",
    image: "/images/card-impresion-3d.jpg",
    alt: "Ilustración 3D de prensa digital Konica Minolta imprimiendo pósters y tarjetas a color",
    accent: "#f0a347",
  },
  {
    id: "diseno",
    num: "02",
    name: "Diseño",
    tagline: "Logos e Identidad",
    ctaLabel: "Ir a Diseño Gráfico",
    href: "/estados/marca",
    image: "/images/card-diseno-3d.jpg",
    alt: "Personaje 3D de diseñador gráfico con lápiz digital, trazos vectoriales y paletas",
    accent: "#c2306f",
  },
  {
    id: "web",
    num: "03",
    name: "Web MX",
    tagline: "5 Paquetes · Demos",
    ctaLabel: "Ir a Páginas Web",
    href: "/estados/web",
    image: "/images/card-web-3d.jpg",
    alt: "Personaje 3D de diseñador web con laptop e interfaces digitales flotantes",
    accent: "#ea0053",
  },
  {
    id: "uv",
    num: "04",
    name: "DTF UV",
    tagline: "Relieve 3D Rígidos",
    ctaLabel: "Ir a DTF UV 3D",
    href: "/estados/uv",
    image: "/images/card-dtf-uv-3d.jpg",
    alt: "Arte 3D de termo negro, taza y acrílico con calcomanías DTF UV relieve brillante",
    accent: "#d64fd0",
  },
  {
    id: "textil",
    num: "05",
    name: "Textil",
    tagline: "Playeras y Gorras",
    ctaLabel: "Ir a DTF Textil",
    href: "/estados/textil",
    image: "/images/card-dtf-textil-3d.jpg",
    alt: "Arte 3D de playera negra y gorra con estampado DTF Textil a todo color",
    accent: "#ff7a59",
  },
];

// Slot index 2 is always the center spotlight (as-s3)
const SLOT_CLASSES = ["as-s1", "as-s2", "as-s3", "as-s4", "as-s5"] as const;

export function ArtStockDeckHero() {
  const router = useRouter();
  const { trackWhatsappClick } = useExperience();
  const deckRef = useRef<HTMLUListElement | null>(null);

  // Maps card index (0..4) -> current visual slot (0..4 where 2 is center s3)
  const [slotByCard, setSlotByCard] = useState<number[]>([0, 1, 2, 3, 4]);
  const [paused, setPaused] = useState(false);

  const activeCardIdx = slotByCard.indexOf(2);
  const activeCard = DECK_CARDS[activeCardIdx >= 0 ? activeCardIdx : 2];

  const bringCardToCenter = useCallback(
    (cardIdx: number) => {
      const currentSlot = slotByCard[cardIdx];
      if (currentSlot === 2) {
        router.push(DECK_CARDS[cardIdx].href);
        return;
      }
      // Rotate slots cyclically so clicked card lands cleanly in center (slot 2)
      const shift = 2 - currentSlot;
      setSlotByCard((prev) =>
        prev.map((slot) => (slot + shift + 5) % 5)
      );
    },
    [router, slotByCard]
  );

  // Deck pointer parallax (--px, --py)
  const handleDeckMove = (e: React.PointerEvent<HTMLUListElement>) => {
    if (paused || e.pointerType === "touch") return;
    const el = deckRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const py = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty("--px", px.toFixed(3));
    el.style.setProperty("--py", py.toFixed(3));
  };

  const handleDeckLeave = () => {
    const el = deckRef.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  };

  // Individual card 3D tilt + holographic cursor sheen
  const handleCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (paused || e.pointerType === "touch") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 16;
    const ry = (x - 0.5) * 16;
    el.classList.add("activa");
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  };

  const handleCardLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.classList.remove("activa");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  // Keyboard navigation when deck is focused
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.key === "ArrowRight" && document.activeElement?.closest(".as-deck")) {
        e.preventDefault();
        setSlotByCard((prev) => prev.map((s) => (s + 4) % 5));
      } else if (
        e.key === "ArrowLeft" &&
        document.activeElement?.closest(".as-deck")
      ) {
        e.preventDefault();
        setSlotByCard((prev) => prev.map((s) => (s + 1) % 5));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="as-hero rounded-[30px] border border-white/[0.08] bg-[#09080b]/85 px-4 sm:px-6">
      {/* Architectural Grid, Perspective Floor, Corner Viewfinder & Crimson Halo */}
      <div className="as-hero-grid" aria-hidden="true" />
      <div className="as-hero-floor" aria-hidden="true" />
      <div className="as-hero-frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="as-hero-glow" aria-hidden="true" />

      {/* 5-CARD COLLECTIBLE 3D FAN DECK */}
      <ul
        ref={deckRef}
        onPointerMove={handleDeckMove}
        onPointerLeave={handleDeckLeave}
        aria-label="Servicios principales de ADBA Diseño en cartas interactivas"
        className={`as-deck ${paused ? "is-paused" : ""}`}
      >
        {DECK_CARDS.map((card, cardIdx) => {
          const slotIdx = slotByCard[cardIdx];
          const slotClass = SLOT_CLASSES[slotIdx];
          const isCenter = slotIdx === 2;

          return (
            <li
              key={card.id}
              className={`as-slot ${slotClass}`}
              onClick={() => bringCardToCenter(cardIdx)}
            >
              <div className="as-par">
                <div className="as-enter">
                  <div className="as-float">
                    <div
                      className="as-tilt"
                      onPointerMove={handleCardMove}
                      onPointerLeave={handleCardLeave}
                    >
                      <button
                        type="button"
                        aria-label={
                          isCenter
                            ? `${card.name}: ${card.tagline}. Abrir sección`
                            : `Traer al frente ${card.name}: ${card.tagline}`
                        }
                        className="as-card block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e63]"
                      >
                        <img
                          src={card.image}
                          alt={card.alt}
                          width={600}
                          height={804}
                          loading={isCenter ? "eager" : "lazy"}
                          decoding="async"
                        />
                        <span className="as-card-name">{card.name}</span>
                        <span className="as-card-num">{card.num}</span>
                        <div className="as-card-foot">
                          <span className="as-barcode" aria-hidden="true" />
                          <span>{card.tagline}</span>
                        </div>
                        <span className="as-card-sheen" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Active Card Quick Bar + Motion Toggle */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-2">
        <Link
          href={activeCard.href}
          className="inline-flex items-center gap-2 rounded-full border border-[#ea0053]/45 bg-[#131116]/95 px-4 py-1.5 text-xs font-semibold text-[#f3eff2] shadow-[0_8px_24px_-8px_rgba(234,0,83,0.6)] transition hover:border-[#ff2e63] hover:bg-[#ea0053]"
        >
          <span className="font-mono-tech text-[10px] text-[#ff4f9a]">
            {activeCard.num}
          </span>
          <span>{activeCard.ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#131116]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#a9a2aa] transition hover:border-white/30 hover:text-white"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3" />
              <span>Reanudar</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" />
              <span>Pausar</span>
            </>
          )}
        </button>
      </div>

      {/* HERO COPY — CENTERED EDITORIAL ARTSTOCK STYLE (100% LIVETEXT COMPATIBLE) */}
      <div className="relative z-10 mx-auto mt-6 flex max-w-3xl flex-col items-center text-center">
        <p className="font-mono-tech inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#f3eff2]">
          <span className="as-live-dot" aria-hidden="true" />
          <span>Col. Obrera, CDMX · Taller propio · Entregas 24–48h</span>
        </p>

        <h1 className="font-display mt-5 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] text-[#f3eff2] sm:text-6xl lg:text-[4.25rem]">
          <LiveText
            id="home.hero.title1"
            fallback="Tu marca, tus productos y tu web."
            label="Hero Principal · Primera línea"
          />{" "}
          <span className="text-[#ea0053]">
            <LiveText
              id="home.hero.title2"
              fallback="Todo en un lugar."
              label="Hero Principal · Frase resaltada"
            />
          </span>
        </h1>

        <p className="mt-4 max-w-[54ch] text-sm leading-relaxed text-[#a9a2aa] sm:text-base">
          <LiveText
            id="home.hero.subtitle"
            fallback="Diseño Gráfico, Impresión Digital Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales, Soporte PC y Páginas Web MX."
            multiline
            label="Hero Principal · Subtítulo"
          />
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Magnetic strength={0.18}>
            <a
              href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%20%5BConsulta%20General%5D%20Quiero%20cotizar%20un%20proyecto%20para%20mi%20negocio."
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackWhatsappClick}
              className="as-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Atención por WhatsApp</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </Magnetic>

          <Magnetic strength={0.18}>
            <a
              href="#servicios-directos"
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-6 py-3 text-sm font-semibold text-[#f3eff2] transition hover:border-white/35 hover:bg-white/[0.08]"
            >
              <span>Ver los 7 servicios</span>
              <ChevronRight className="h-4 w-4 text-[#ff2e63]" />
            </a>
          </Magnetic>
        </div>

        {/* Minimal ArtStock-style Hero Meta Bar */}
        <div className="font-mono-tech mt-8 flex w-full flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-[10px] uppercase tracking-[0.14em] text-[#a9a2aa]">
          <span className="inline-flex items-center gap-2">
            <span className="as-live-dot" aria-hidden="true" />
            Haz clic en cualquier carta para traerla al frente
          </span>
          <span>55 8393 8608 · Lun–Sáb 09:00–19:00</span>
        </div>
      </div>
    </div>
  );
}
