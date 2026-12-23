"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, MessageCircle, Pause, Play } from "lucide-react";
import { Magnetic } from "@/components/editorial/MagneticButton";
import { useExperience } from "@/context/ExperienceProvider";
import { LiveText } from "@/context/SiteContentProvider";

/* ============================================================
   ARTSTOCK 100% POP-OUT CHARACTER DECK HERO — ADBA DISEÑO
   - 5 personajes 3D recortados a PNG transparente QUE REBASAN
     LA PARTE SUPERIOR DE SUS TARJETAS (.as-card.as-pj):
       01 Konica  -> personaje sacando impresiones a color
       02 Diseño  -> diseñador gráfico con tableta y lápiz digital
       03 Web MX  -> diseñador web con laptop e interfaces UI
       04 DTF UV  -> persona sosteniendo termo negro con relieve UV
       05 Textil  -> persona sosteniendo playera negra estampada
   - Fondo animado con silueta neón del logo ADBA (.as-hero-portal),
     partículas flotantes, rejilla 64px, piso en perspectiva 3D,
     esquinas de visor y halo giratorio detrás de la carta central.
   - Auto-rotación suave cada 5.5s (se pausa al pasar el mouse o
     con el botón Pausar), clic en lateral = trae al centro,
     clic en central = abre la página del servicio.
   - Títulos proporcionados y equilibrados (no gigantes).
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
  tinteRgb: string;
}

const DECK_CARDS: DeckCardItem[] = [
  {
    id: "impresion",
    num: "01",
    name: "Impresión",
    tagline: "Konica 33–120 cm",
    ctaLabel: "Ir a Impresión Digital",
    href: "/estados/impresion",
    image: "/images/char-impresion.png",
    alt: "Personaje 3D sacando impresiones a todo color de prensa digital Konica Minolta",
    tinteRgb: "255 130 40",
  },
  {
    id: "diseno",
    num: "02",
    name: "Diseño",
    tagline: "Logos e Identidad",
    ctaLabel: "Ir a Diseño Gráfico",
    href: "/estados/marca",
    image: "/images/char-diseno.png",
    alt: "Personaje 3D de diseñador gráfico con tableta digital y lápiz óptico",
    tinteRgb: "255 64 170",
  },
  {
    id: "web",
    num: "03",
    name: "Web MX",
    tagline: "5 Paquetes · Demos",
    ctaLabel: "Ir a Páginas Web",
    href: "/estados/web",
    image: "/images/char-web.png",
    alt: "Personaje 3D de diseñador web con lentes y laptop mostrando diseño UI",
    tinteRgb: "234 0 83",
  },
  {
    id: "uv",
    num: "04",
    name: "DTF UV",
    tagline: "Termos y Rígidos 3D",
    ctaLabel: "Ir a DTF UV 3D",
    href: "/estados/uv",
    image: "/images/char-uv.png",
    alt: "Personaje 3D sosteniendo un termo negro con logotipo DTF UV en relieve 3D",
    tinteRgb: "160 84 255",
  },
  {
    id: "textil",
    num: "05",
    name: "DTF Textil",
    tagline: "Playeras y Gorras",
    ctaLabel: "Ir a DTF Textil",
    href: "/estados/textil",
    image: "/images/char-textil.png",
    alt: "Personaje 3D sosteniendo una playera negra con estampado DTF Textil a todo color",
    tinteRgb: "40 214 140",
  },
];

const SLOT_CLASSES = ["as-s1", "as-s2", "as-s3", "as-s4", "as-s5"] as const;

export function ArtStockDeckHero() {
  const router = useRouter();
  const { trackWhatsappClick } = useExperience();
  const deckRef = useRef<HTMLUListElement | null>(null);

  const [slotByCard, setSlotByCard] = useState<number[]>([0, 1, 2, 3, 4]);
  const [paused, setPaused] = useState(false);
  const [hoveringDeck, setHoveringDeck] = useState(false);

  const activeCardIdx = slotByCard.indexOf(2);
  const activeCard = DECK_CARDS[activeCardIdx >= 0 ? activeCardIdx : 2];

  const bringCardToCenter = useCallback(
    (cardIdx: number) => {
      const currentSlot = slotByCard[cardIdx];
      if (currentSlot === 2) {
        router.push(DECK_CARDS[cardIdx].href);
        return;
      }
      const shift = 2 - currentSlot;
      setSlotByCard((prev) => prev.map((slot) => (slot + shift + 5) % 5));
    },
    [router, slotByCard]
  );

  // Automatic gentle deck shuffle (like ArtStock baraja.js), pauses on hover or manual pause
  useEffect(() => {
    if (paused || hoveringDeck) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const timer = window.setInterval(() => {
      setSlotByCard((prev) => prev.map((slot) => (slot + 4) % 5));
    }, 5200);

    return () => window.clearInterval(timer);
  }, [paused, hoveringDeck]);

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
    setHoveringDeck(false);
    const el = deckRef.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  };

  const handleCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (paused || e.pointerType === "touch") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 15;
    const ry = (x - 0.5) * 15;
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

  return (
    <div className="as-hero rounded-[30px] border border-white/[0.08] bg-[#09080b]/88 px-4 sm:px-6">
      {/* 100% ArtStock Layered Background: Moving ADBA Neon Logo Silhouette + Particles + Grid + Floor + Viewfinder + Glow */}
      <div className="as-hero-portal" aria-hidden="true">
        <img
          src="/images/adba-portal-logo.png"
          alt=""
          width={752}
          height={438}
          decoding="async"
        />
      </div>
      <div className="as-particulas" aria-hidden="true" />
      <div className="as-hero-grid" aria-hidden="true" />
      <div className="as-hero-floor" aria-hidden="true" />
      <div className="as-hero-frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="as-hero-glow" aria-hidden="true" />

      {/* 5-CARD POP-OUT CHARACTER DECK */}
      <ul
        ref={deckRef}
        onPointerEnter={() => setHoveringDeck(true)}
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
                        style={
                          {
                            "--tinte": card.tinteRgb,
                          } as React.CSSProperties
                        }
                        aria-label={
                          isCenter
                            ? `${card.name}: ${card.tagline}. Abrir sección`
                            : `Traer al frente ${card.name}: ${card.tagline}`
                        }
                        className="as-card as-pj block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e63]"
                      >
                        <span className="as-pj-panel" aria-hidden="true" />
                        <span className="as-pj-img">
                          <img
                            src={card.image}
                            alt={card.alt}
                            width={650}
                            height={850}
                            loading={isCenter ? "eager" : "lazy"}
                            decoding="async"
                          />
                        </span>
                        <div className="as-pj-tx">
                          <span className="as-pj-name">{card.name}</span>
                          <p className="as-pj-lema">{card.tagline}</p>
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
      <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-2">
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

      {/* HERO COPY — BALANCED PROPORTIONED TITLE (NOT OVERSIZED) */}
      <div className="relative z-10 mx-auto mt-5 flex max-w-3xl flex-col items-center text-center">
        <p className="font-mono-tech inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#f3eff2]">
          <span className="as-live-dot" aria-hidden="true" />
          <span>Col. Obrera, CDMX · Taller propio · Entregas 24–48h</span>
        </p>

        <h1 className="font-display mt-4 text-2xl font-extrabold uppercase leading-[1.02] tracking-[-0.03em] text-[#f3eff2] sm:text-4xl lg:text-[2.95rem]">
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

        <p className="mt-3 max-w-[54ch] text-xs leading-relaxed text-[#a9a2aa] sm:text-sm">
          <LiveText
            id="home.hero.subtitle"
            fallback="Diseño Gráfico, Impresión Digital Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales, Soporte PC y Páginas Web MX."
            multiline
            label="Hero Principal · Subtítulo"
          />
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Magnetic strength={0.18}>
            <a
              href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%20%5BConsulta%20General%5D%20Quiero%20cotizar%20un%20proyecto%20para%20mi%20negocio."
              target="_blank"
              rel="noopener noreferrer"
              onClick={trackWhatsappClick}
              className="as-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold text-white sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Atención por WhatsApp</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </Magnetic>

          <Magnetic strength={0.18}>
            <a
              href="#servicios-directos"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-5 py-2.5 text-xs font-semibold text-[#f3eff2] transition hover:border-white/35 hover:bg-white/[0.08] sm:text-sm"
            >
              <span>Ver los 7 servicios</span>
              <ChevronRight className="h-4 w-4 text-[#ff2e63]" />
            </a>
          </Magnetic>
        </div>

        <div className="font-mono-tech mt-7 flex w-full flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-[10px] uppercase tracking-[0.14em] text-[#a9a2aa]">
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
