"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";
import { captureCustomerQuestion } from "@/lib/runtime/knowledge-center";
import { ConfiguratorProductId, HeroId, StoryId } from "@/lib/experience-os/types";

/* ============================================================
   ACTO 2 · EL SEGUNDO HÉROE — EL ESCÁNER DE NEGOCIOS
   "Describe tu negocio en una frase."
   Devuelve un diagnóstico visual instantáneo (no texto largo)
   + "Tu siguiente paso recomendado" basado 100% en los 7
   servicios reales de ADBA ad.
   ============================================================ */

type PriorityTier =
  | "Prioritaria"
  | "Necesaria"
  | "Muy recomendable"
  | "Recomendada"
  | "Opcional";

interface DiagnosticItem {
  area: string;
  tier: PriorityTier;
  score: number; // 0-100 visual bar
  realServices: string;
  heroId: HeroId;
}

interface BusinessDiagnosis {
  detectedProfile: string;
  storyId: StoryId;
  primaryProductKey: ConfiguratorProductId;
  primaryHero: HeroId;
  nextStepTitle: string;
  nextStepReason: string;
  beforeSnapshot: string;
  afterSnapshot: string;
  items: DiagnosticItem[];
}

const EXAMPLE_PHRASES = [
  "Cafetería artesanal",
  "Consultorio dental",
  "Abogado / Despacho",
  "Estética o Salón",
  "Restaurante local",
  "Tienda o Emprendimiento",
];

function analyzeBusinessPhrase(rawInput: string): BusinessDiagnosis {
  const q = rawInput.trim().toLowerCase();

  if (/(cafeter|café|cafe|postre|panader|reposter)/.test(q)) {
    return {
      detectedProfile: "Cafetería / Barra de Café",
      storyId: "cafeteria",
      primaryProductKey: "termo_dtf_uv",
      primaryHero: "branding",
      nextStepTitle: "Identidad + Termos DTF UV + Playeras",
      nextStepReason:
        "En cafeterías la primera impresión en barra multiplica recomendaciones. Arranca con logotipo profesional, termos DTF UV 3D y playeras para tu equipo.",
      beforeSnapshot: "Local poco visible y vasos genéricos sin marca reconocible.",
      afterSnapshot:
        "Logotipo profesional, playeras/gorras DTF Textil, termos y tazas DTF UV 3D, promocionales y página web con WhatsApp.",
      items: [
        {
          area: "IDENTIDAD",
          tier: "Necesaria",
          score: 96,
          realServices: "Logotipo vectorial, tarjetas mate/brillo, volantes y redes",
          heroId: "branding",
        },
        {
          area: "PROMOCIÓN & DTF UV",
          tier: "Muy recomendable",
          score: 88,
          realServices: "Termos metálicos, vasos de cristal y tazas con relieve 3D",
          heroId: "dtf_uv",
        },
        {
          area: "UNIFORMES DTF TEXTIL",
          tier: "Recomendada",
          score: 82,
          realServices: "Playeras, sudaderas y gorras que no se agrietan al lavar",
          heroId: "dtf_textil",
        },
        {
          area: "PRESENCIA DIGITAL",
          tier: "Recomendada",
          score: 78,
          realServices: "Página Web MX con Dominio, Hosting, SSL, SEO CDMX y WhatsApp",
          heroId: "web",
        },
      ],
    };
  }

  if (/(abogad|despacho|notar|contador|arquitect|consultor|inmobiliari|oficina|empresa)/.test(q)) {
    return {
      detectedProfile: "Servicios Profesionales / Despacho",
      storyId: "corporate",
      primaryProductKey: "sitio_web",
      primaryHero: "web",
      nextStepTitle: "Página Web + SEO Google CDMX + Papelería",
      nextStepReason:
        "Tus clientes te buscan en Google antes de llamarte. Tu prioridad es una página web que inspire confianza, tarjetas mate/brillo y artículos ejecutivos.",
      beforeSnapshot: "Sin presencia profesional en Google ni tarjetas que respalden tu despacho.",
      afterSnapshot:
        "Página web oficial con SEO en CDMX, tarjetas corporativas, libretas curpiel, plumas de aluminio y equipos PC optimizados.",
      items: [
        {
          area: "PRESENCIA DIGITAL",
          tier: "Prioritaria",
          score: 98,
          realServices: "Página Web MX (Dominio, Hosting, SSL, WhatsApp y SEO Google CDMX)",
          heroId: "web",
        },
        {
          area: "IDENTIDAD",
          tier: "Necesaria",
          score: 90,
          realServices: "Logotipo vectorial, Manual de Marca Pantone y tarjetas mate/brillo",
          heroId: "branding",
        },
        {
          area: "PROMOCIONALES EJECUTIVOS",
          tier: "Recomendada",
          score: 74,
          realServices: "Libretas de curpiel, bolígrafos de aluminio, termos y USBs",
          heroId: "dtf_uv",
        },
        {
          area: "SOPORTE & PROGRAMAS PC",
          tier: "Recomendada",
          score: 70,
          realServices: "Programas de oficina/diseño, limpieza de virus y upgrade SSD/RAM",
          heroId: "web",
        },
      ],
    };
  }

  if (/(consultorio|clínica|clinica|dental|dentist|médic|medic|doctor|psicólog|psicolog|veterinari|salud)/.test(q)) {
    return {
      detectedProfile: "Consultorio / Clínica",
      storyId: "medical",
      primaryProductKey: "sitio_web",
      primaryHero: "web",
      nextStepTitle: "Página Web con SEO Local + Papelería & PC",
      nextStepReason:
        "Los pacientes eligen confianza visual. Combina una página web rápida para agendar por WhatsApp con tarjetas, folletos informativos y artículos ejecutivos.",
      beforeSnapshot: "Pacientes que no te ubican en Google ni ven claridad en tu marca.",
      afterSnapshot:
        "Sitio web optimizado para CDMX, logotipo limpio, tarjetas y folletos, promocionales ejecutivos y PCs al 100%.",
      items: [
        {
          area: "PRESENCIA DIGITAL",
          tier: "Prioritaria",
          score: 96,
          realServices: "Página Web con Dominio, Hosting, SSL, SEO CDMX y botón WhatsApp",
          heroId: "web",
        },
        {
          area: "IDENTIDAD & PAPELERÍA",
          tier: "Necesaria",
          score: 92,
          realServices: "Logotipo vectorial, tarjetas mate/brillo y folletos informativos",
          heroId: "branding",
        },
        {
          area: "PROMOCIONALES",
          tier: "Muy recomendable",
          score: 76,
          realServices: "Plumas de aluminio, libretas curpiel y tazas con tu logo",
          heroId: "dtf_uv",
        },
        {
          area: "SOPORTE & PROGRAMAS PC",
          tier: "Recomendada",
          score: 68,
          realServices: "Mantenimiento preventivo, programas de oficina y SSD/RAM",
          heroId: "web",
        },
      ],
    };
  }

  if (/(restaurant|comida|taquer|hamburg|pizza|cocina|bar|alitas|sushi)/.test(q)) {
    return {
      detectedProfile: "Restaurante / Local de Comida",
      storyId: "restaurant",
      primaryProductKey: "playera_dtf_textil",
      primaryHero: "dtf_textil",
      nextStepTitle: "Uniformes DTF Textil + Vasos UV + Página Web",
      nextStepReason:
        "Uniforma a tu equipo con prendas duraderas, entrega volantes en tu zona, personaliza tus vasos/termos en DTF UV y conecta pedidos directos por WhatsApp.",
      beforeSnapshot: "Equipo sin uniforme y sin página propia para recibir pedidos.",
      afterSnapshot:
        "Playeras y gorras DTF Textil, logotipo profesional, volantes/folletos, vasos DTF UV y página web con WhatsApp.",
      items: [
        {
          area: "UNIFORMES DTF TEXTIL",
          tier: "Prioritaria",
          score: 94,
          realServices: "Playeras, sudaderas y gorras personalizadas de larga duración",
          heroId: "dtf_textil",
        },
        {
          area: "IDENTIDAD & VOLANTES",
          tier: "Necesaria",
          score: 88,
          realServices: "Logotipo vectorial, folletos, volantes y artes para redes",
          heroId: "branding",
        },
        {
          area: "PRESENCIA DIGITAL",
          tier: "Muy recomendable",
          score: 82,
          realServices: "Página Web rápida con ubicación y pedidos directos por WhatsApp",
          heroId: "web",
        },
        {
          area: "DTF UV EN VASOS Y TERMOS",
          tier: "Recomendada",
          score: 70,
          realServices: "Vasos de cristal, cilindros o termos con relieve 3D",
          heroId: "dtf_uv",
        },
      ],
    };
  }

  if (/(estética|estetica|salón|salon|barber|uñas|unas|spa|belleza)/.test(q)) {
    return {
      detectedProfile: "Estética / Salón / Barbería",
      storyId: "entrepreneur",
      primaryProductKey: "termo_dtf_uv",
      primaryHero: "branding",
      nextStepTitle: "Logo + Tarjetas + Uniformes y Web",
      nextStepReason:
        "Tu imagen es tu carta de presentación. Entrega tarjetas con acabado profesional, viste a tu equipo con DTF Textil y recibe citas por WhatsApp.",
      beforeSnapshot: "Clientes que no te ubican en Google ni recuerdan tu marca.",
      afterSnapshot:
        "Logo elegante, tarjetas mate/brillo, playeras DTF Textil para tu equipo, termos con tu marca y sitio web para citas.",
      items: [
        {
          area: "IDENTIDAD",
          tier: "Prioritaria",
          score: 95,
          realServices: "Logotipo moderno, tarjetas mate/brillo y posts para redes",
          heroId: "branding",
        },
        {
          area: "PRESENCIA DIGITAL",
          tier: "Muy recomendable",
          score: 86,
          realServices: "Página Web responsiva con SEO CDMX y botón directo a WhatsApp",
          heroId: "web",
        },
        {
          area: "UNIFORMES & PROMOCIONALES",
          tier: "Recomendada",
          score: 78,
          realServices: "Playeras DTF Textil y termos/tazas con tu marca en DTF UV 3D",
          heroId: "dtf_uv",
        },
      ],
    };
  }

  // Default: Tienda / Emprendimiento / Cualquier otra idea
  return {
    detectedProfile: rawInput.trim() ? rawInput.trim() : "Nuevo Negocio / Tienda",
    storyId: "entrepreneur",
    primaryProductKey: "termo_dtf_uv",
    primaryHero: "branding",
    nextStepTitle: "Identidad + Promocionales/DTF + Página Web",
    nextStepReason:
      "Empieza con lo que genera ventas desde la primera semana: un logo profesional, tarjetas/volantes, productos personalizados con tu marca y tu página web.",
    beforeSnapshot: "Una gran idea que todavía no se ve como un negocio establecido.",
    afterSnapshot:
      "Logotipo vectorial, tarjetas y volantes, productos en DTF UV/Textil y página web lista para recibir clientes.",
    items: [
      {
        area: "IDENTIDAD",
        tier: "Necesaria",
        score: 94,
        realServices: "Logotipo vectorial, Manual Pantone, tarjetas mate/brillo y redes",
        heroId: "branding",
      },
      {
        area: "PRESENCIA DIGITAL",
        tier: "Muy recomendable",
        score: 88,
        realServices: "Página Web MX con Dominio, Hosting, SSL, SEO y WhatsApp",
        heroId: "web",
      },
      {
        area: "PROMOCIÓN & DTF UV",
        tier: "Muy recomendable",
        score: 82,
        realServices: "Termos, tazas cerámicas/mágicas, libretas curpiel, plumas y USBs",
        heroId: "dtf_uv",
      },
      {
        area: "ROPA & DTF TEXTIL",
        tier: "Recomendada",
        score: 74,
        realServices: "Playeras, sudaderas y gorras por pieza maquilada o metro lineal",
        heroId: "dtf_textil",
      },
      {
        area: "SOPORTE & PROGRAMAS PC",
        tier: "Opcional",
        score: 64,
        realServices: "Programas de diseño/oficina, formateo, virus y upgrade SSD/RAM",
        heroId: "web",
      },
    ],
  };
}

function tierBadgeStyle(tier: PriorityTier): string {
  switch (tier) {
    case "Prioritaria":
      return "border-amber-400/40 bg-amber-400/15 text-amber-300";
    case "Necesaria":
      return "border-cyan-400/40 bg-cyan-400/15 text-cyan-300";
    case "Muy recomendable":
      return "border-emerald-400/40 bg-emerald-400/15 text-emerald-300";
    case "Recomendada":
      return "border-white/20 bg-white/[0.06] text-slate-200";
    default:
      return "border-white/10 bg-white/[0.03] text-slate-400";
  }
}

export function BusinessScanner() {
  const {
    trackInterest,
    trackWhatsappClick,
    selectBusinessStory,
    unlockDiscovery,
  } = useExperience();

  const [phrase, setPhrase] = useState("Cafetería artesanal");
  const [submittedPhrase, setSubmittedPhrase] = useState("Cafetería artesanal");

  const diagnosis = useMemo(
    () => analyzeBusinessPhrase(submittedPhrase),
    [submittedPhrase]
  );

  const runDiagnosis = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setPhrase(clean);
    setSubmittedPhrase(clean);
    const result = analyzeBusinessPhrase(clean);
    trackInterest(result.primaryHero, 3);
    unlockDiscovery("business-scanner", `Diagnóstico realizado: ${clean}`);
    captureCustomerQuestion(`Diagnóstico de negocio: ${clean}`, "Ventas");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runDiagnosis(phrase);
  };

  const handleWhatsAppDiagnosis = () => {
    trackWhatsappClick();
    const topAreas = diagnosis.items
      .slice(0, 3)
      .map((i) => `• ${i.area} (${i.tier})`)
      .join("\n");
    const msg = `Hola ADBA ad! Hice el diagnóstico en su sitio para mi negocio: "${submittedPhrase}".\nSiguiente paso sugerido: ${diagnosis.nextStepTitle}.\nPrioridades detectadas:\n${topAreas}\n¿Podemos platicar sobre cómo arrancar?`;
    window.open(
      `https://wa.me/525583938608?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section
      id="scanner"
      className="relative py-20 text-[#f5f5f7]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="adba-glass relative overflow-hidden rounded-[28px] p-6 sm:p-10">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{
              borderColor: "var(--adba-border-glow)",
              backgroundColor: "var(--adba-glow)",
              color: "var(--adba-accent)",
            }}
          >
            <Compass className="h-3.5 w-3.5" />
            Diagnóstico en 5 segundos
          </span>

          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Describe tu negocio en una frase.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            No te abrumes viendo servicios sueltos. Dinos qué haces o qué
            quieres abrir y te mostramos qué necesitas primero y qué puede
            esperar.
          </p>
        </div>

        {/* Clean Single-Line Input + Quick Chips */}
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-7 flex max-w-2xl flex-col gap-2.5 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder="Ej. Tengo una cafetería pequeña en CDMX..."
              className="w-full rounded-2xl border border-white/15 bg-[#070910] py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-white/35 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:brightness-110"
            style={{ backgroundColor: "var(--adba-accent)" }}
          >
            <Sparkles className="h-4 w-4" />
            <span>Ver diagnóstico</span>
          </button>
        </form>

        <div className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-2">
          {EXAMPLE_PHRASES.map((example) => {
            const active =
              submittedPhrase.toLowerCase() === example.toLowerCase();
            return (
              <button
                key={example}
                type="button"
                onClick={() => runDiagnosis(example)}
                className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                  active
                    ? "border border-white/30 bg-white/15 font-semibold text-white"
                    : "border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white"
                }`}
              >
                {example}
              </button>
            );
          })}
        </div>

        {/* Visual Diagnostic Output */}
        <AnimatePresence mode="wait">
          <motion.div
            key={submittedPhrase}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32 }}
            className="mt-10 grid gap-6 lg:grid-cols-12"
          >
            {/* Left: Visual Priority Matrix */}
            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Radiografía para: {diagnosis.detectedProfile}
                </p>
                <span className="text-[11px] text-slate-500">
                  Prioridad sugerida
                </span>
              </div>

              {diagnosis.items.map((item) => (
                <div
                  key={item.area}
                  className="rounded-2xl border border-white/10 bg-[#070910]/85 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold tracking-wide text-white">
                      {item.area}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierBadgeStyle(
                        item.tier
                      )}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {item.tier}
                    </span>
                  </div>

                  {/* Animated Visual Priority Bar */}
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.score}%` }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: "var(--adba-accent)" }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.realServices}
                  </p>
                </div>
              ))}
            </div>

            {/* Right: Recommended Next Step + ANTES -> DESPUÉS */}
            <div className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#070910] p-6 lg:col-span-5">
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: "var(--adba-accent)" }}
                >
                  Tu siguiente paso recomendado
                </p>

                <h3 className="font-display mt-2 text-2xl font-semibold text-white">
                  {diagnosis.nextStepTitle}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {diagnosis.nextStepReason}
                </p>

                {/* Regla de Transformación: ANTES → DESPUÉS */}
                <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Antes
                    </span>
                    <p className="mt-1 text-xs text-slate-400">
                      {diagnosis.beforeSnapshot}
                    </p>
                  </div>
                  <div className="border-t border-white/[0.07] pt-3">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-[0.18em]"
                      style={{ color: "var(--adba-accent)" }}
                    >
                      Después con ADBA ad
                    </span>
                    <p className="mt-1 text-xs font-medium text-white">
                      {diagnosis.afterSnapshot}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={handleWhatsAppDiagnosis}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-xs font-bold text-white transition hover:brightness-110"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Cuéntanos tu idea por WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectBusinessStory(diagnosis.storyId, true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/[0.09]"
                >
                  <span>Ver Kit de Lanzamiento sugerido</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      </div>
    </section>
  );
}
