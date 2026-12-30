"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Megaphone,
  RotateCcw,
  Save,
  Type,
} from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";
import { useSiteContent } from "@/context/SiteContentProvider";
import { CITY_STATES, CityStateId } from "@/lib/city/adba-city";

/* ============================================================
   GESTOR EN VIVO DE CINTILLO Y TEXTOS DEL SITIO (PARA /admin)
   - Guarda el Cintillo directamente en /api/world-state
     (data/world-state.json en Hostinger).
   - Guarda cualquier texto de portada, servicios, FAQ y pie en
     /api/site-content (data/site-content.json en Hostinger).
   - Incluye botón "Editar textos directo sobre la página".
   ============================================================ */

interface EditableFieldDef {
  id: string;
  label: string;
  fallback: string;
  multiline?: boolean;
}

const HOME_FIELDS: EditableFieldDef[] = [
  {
    id: "home.hero.title1",
    label: "Hero Principal · Primera línea",
    fallback: "Tu marca, tus productos y tu web.",
  },
  {
    id: "home.hero.title2",
    label: "Hero Principal · Frase resaltada a color",
    fallback: "Todo en un lugar.",
  },
  {
    id: "home.hero.subtitle",
    label: "Hero Principal · Subtítulo",
    fallback:
      "Diseño Gráfico, Impresión Digital Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales, Soporte PC y Páginas Web MX.",
    multiline: true,
  },
  {
    id: "home.services.eyebrow",
    label: "Sección Servicios · Etiqueta superior",
    fallback: "Directo a lo que necesitas",
  },
  {
    id: "home.services.title",
    label: "Sección Servicios · Título",
    fallback: "¿Qué necesitas hoy?",
  },
  {
    id: "home.faq.title",
    label: "Preguntas Frecuentes · Título",
    fallback: "Resuelve tus dudas en segundos.",
  },
  {
    id: "footer.company",
    label: "Pie de Página · Nombre del taller",
    fallback: "Arte Digital Impresión Digital y Pre-prensa",
  },
  {
    id: "footer.address",
    label: "Pie de Página · Dirección y horario",
    fallback:
      "José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX · Lun a Vie 11:00 am – 6:30 pm",
  },
  {
    id: "footer.copyright",
    label: "Pie de Página · Línea final de derechos",
    fallback: "Diseñado por: ADBA Diseño 2027  Todos los derechos reservados.",
  },
];

const SERVICE_TABS: { id: CityStateId; label: string }[] = [
  { id: "marca", label: "Diseño" },
  { id: "web", label: "Web" },
  { id: "impresion", label: "Impresión" },
  { id: "uv", label: "DTF UV" },
  { id: "textil", label: "DTF Textil" },
  { id: "promocionales", label: "Promos" },
  { id: "soporte", label: "Soporte PC" },
];

export function SiteContentManagerPanel() {
  const router = useRouter();
  const { worldState, refreshWorldState } = useExperience();
  const { texts, getText, saveBulkTexts, setEditMode } = useSiteContent();

  // Cintillo state synced with server worldState
  const [cintilloActive, setCintilloActive] = useState(
    Boolean(worldState?.monthlyOffer?.active)
  );
  const [cintilloTitle, setCintilloTitle] = useState(
    worldState?.monthlyOffer?.title ||
      "¡Aprovecha Descuento Especial en Impresiones y Páginas Web!"
  );
  const [cintilloSubtitle, setCintilloSubtitle] = useState(
    worldState?.monthlyOffer?.subtitle ||
      "Col. Obrera, CDMX · WhatsApp 5583938608"
  );
  const [cintilloCta, setCintilloCta] = useState(
    worldState?.monthlyOffer?.ctaText || "Cotizar ahora"
  );
  const [cintilloPosition, setCintilloPosition] = useState<
    "top" | "hero_inline" | "floating_bottom"
  >("top");
  const [cintilloShape, setCintilloShape] = useState<
    "banner" | "bug" | "card"
  >("banner");
  const [cintilloAccent, setCintilloAccent] = useState<
    "spectrum" | "gold" | "cyan" | "magenta" | "emerald" | "custom"
  >("spectrum");
  const [cintilloCustomBg, setCintilloCustomBg] = useState("#38bdf8");
  const [cintilloCustomBtn, setCintilloCustomBtn] = useState("#f1f7ff");
  const [cintilloSaving, setCintilloSaving] = useState(false);
  const [cintilloMsg, setCintilloMsg] = useState<string | null>(null);
  const [cintilloErr, setCintilloErr] = useState<string | null>(null);

  // Live texts state
  const [activeTab, setActiveTab] = useState<"home" | CityStateId>("home");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [textsSaving, setTextsSaving] = useState(false);
  const [textsMsg, setTextsMsg] = useState<string | null>(null);
  const [textsErr, setTextsErr] = useState<string | null>(null);

  // Load real persisted worldState on mount
  useEffect(() => {
    fetch("/api/world-state", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: {
        worldState?: {
          monthlyOffer?: {
            active?: boolean;
            title?: string;
            subtitle?: string;
            ctaText?: string;
            position?: "top" | "hero_inline" | "floating_bottom";
            type?: "banner" | "bug" | "card";
            accent?: "spectrum" | "gold" | "cyan" | "magenta" | "emerald" | "custom";
            customBgColor?: string;
            customButtonColor?: string;
          };
        };
      }) => {
        const offer = d.worldState?.monthlyOffer;
        if (offer) {
          setCintilloActive(Boolean(offer.active));
          if (offer.title) setCintilloTitle(offer.title);
          if (offer.subtitle !== undefined) setCintilloSubtitle(offer.subtitle);
          if (offer.ctaText) setCintilloCta(offer.ctaText);
          if (offer.position) setCintilloPosition(offer.position);
          if (offer.type === "banner" || offer.type === "bug" || offer.type === "card") {
            setCintilloShape(offer.type);
          }
          if (offer.accent) setCintilloAccent(offer.accent);
          if (offer.customBgColor) setCintilloCustomBg(offer.customBgColor);
          if (offer.customButtonColor) setCintilloCustomBtn(offer.customButtonColor);
        }
      })
      .catch(() => {});
  }, []);

  const currentFields: EditableFieldDef[] =
    activeTab === "home"
      ? HOME_FIELDS
      : [
          {
            id: `state.${activeTab}.heroHeadline`,
            label: `Hero ${CITY_STATES[activeTab].name} · Título principal`,
            fallback: CITY_STATES[activeTab].heroHeadline,
          },
          {
            id: `state.${activeTab}.heroSubtitle`,
            label: `Hero ${CITY_STATES[activeTab].name} · Subtítulo`,
            fallback: CITY_STATES[activeTab].heroSubtitle,
            multiline: true,
          },
          {
            id: `state.${activeTab}.summaryHeadline`,
            label: `Caja Resumen ${CITY_STATES[activeTab].name} · Título`,
            fallback: `Resumen profesional de ${CITY_STATES[activeTab].name}`,
          },
        ];

  const getFieldValue = (f: EditableFieldDef) =>
    drafts[f.id] !== undefined ? drafts[f.id] : getText(f.id, f.fallback);

  const handleSaveCintillo = async (e: React.FormEvent) => {
    e.preventDefault();
    setCintilloSaving(true);
    setCintilloMsg(null);
    setCintilloErr(null);
    try {
      const res = await fetch("/api/world-state", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthlyOffer: {
            active: cintilloActive,
            title: cintilloTitle.trim(),
            subtitle: cintilloSubtitle.trim(),
            ctaText: cintilloCta.trim() || "Cotizar ahora",
            position: cintilloPosition,
            type: cintilloShape,
            accent: cintilloAccent,
            customBgColor: cintilloCustomBg,
            customButtonColor: cintilloCustomBtn,
          },
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setCintilloErr(
          data.error || "No se pudo guardar el cintillo en el servidor."
        );
        return;
      }
      // Also clear any legacy cintillo.* text override so world-state stays source of truth
      await saveBulkTexts({
        "cintillo.title": null,
        "cintillo.subtitle": null,
        "cintillo.cta": null,
      });
      await refreshWorldState();
      setCintilloMsg(
        cintilloActive
          ? "Cintillo guardado y VISIBLE en vivo en todo el sitio."
          : "Cintillo guardado como OCULTO en el sitio."
      );
    } catch {
      setCintilloErr("Error de conexión al guardar el cintillo.");
    } finally {
      setCintilloSaving(false);
    }
  };

  const handleSaveTexts = async (e: React.FormEvent) => {
    e.preventDefault();
    setTextsSaving(true);
    setTextsMsg(null);
    setTextsErr(null);

    const payload: Record<string, string | null> = {};
    for (const f of currentFields) {
      const val = getFieldValue(f).trim();
      payload[f.id] = val === f.fallback.trim() ? null : val;
    }

    const res = await saveBulkTexts(payload);
    setTextsSaving(false);
    if (res.ok) {
      setTextsMsg(
        "Textos guardados y publicados en vivo en www.adbadiseno.com."
      );
    } else {
      setTextsErr(res.error || "No se pudieron guardar los textos.");
    }
  };

  const handleLaunchVisualEditor = () => {
    setEditMode(true);
    router.push("/");
  };

  const customCount = Object.keys(texts).length;

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 pb-16 pt-2 sm:px-6 lg:px-8">
      {/* 1. VISUAL ON-PAGE LIVE EDITOR LAUNCHER */}
      <div
        style={{ "--card-glow": "rgba(225, 29, 116, 0.42)" } as React.CSSProperties}
        className="apple-glass flex flex-wrap items-center justify-between gap-4 rounded-[28px] p-6"
      >
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d74]">
            <Edit3 className="h-3.5 w-3.5" />
            Modo Edición Directa en la Página
          </p>
          <h2 className="font-display mt-1 text-xl font-semibold text-white sm:text-2xl">
            Edita cualquier texto haciendo clic directamente sobre tu página web.
          </h2>
          <p className="mt-1 text-xs text-white/70">
            Activa el modo visual, navega por Inicio o cualquier servicio, haz clic
            sobre el texto que quieras cambiar y guárdalo en vivo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLaunchVisualEditor}
          className="adba-spectrum-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
        >
          <Edit3 className="h-4 w-4" />
          <span>Editar textos directo en el sitio</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 2. CINTILLO PROMOCIONAL (GUARDADO REAL EN HOSTINGER) */}
      <form
        onSubmit={handleSaveCintillo}
        style={{ "--card-glow": "rgba(247, 198, 36, 0.4)" } as React.CSSProperties}
        className="apple-glass rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#f7c624]">
              <Megaphone className="h-3.5 w-3.5" />
              Cintillo Superior Promocional (En Vivo)
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-white">
              Activa o modifica el cintillo de oferta en la parte superior.
            </h2>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/18 bg-black/60 px-4 py-2 text-xs font-semibold text-white">
            <input
              type="checkbox"
              checked={cintilloActive}
              onChange={(e) => setCintilloActive(e.target.checked)}
              className="h-4 w-4 accent-[#25D366]"
            />
            <span>
              {cintilloActive ? "Cintillo ACTIVO en el sitio" : "Cintillo OCULTO"}
            </span>
          </label>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-medium text-white/75">
              Texto principal del cintillo
            </label>
            <input
              type="text"
              required
              value={cintilloTitle}
              onChange={(e) => setCintilloTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#f7c624] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-white/75">
              Texto del botón
            </label>
            <input
              type="text"
              value={cintilloCta}
              onChange={(e) => setCintilloCta(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#f7c624] focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-[11px] font-medium text-white/75">
              Subtítulo opcional (se muestra junto al texto principal)
            </label>
            <input
              type="text"
              value={cintilloSubtitle}
              onChange={(e) => setCintilloSubtitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#f7c624] focus:outline-none"
            />
          </div>

          {/* 3 Posiciones */}
          <div>
            <label className="block text-[11px] font-semibold text-[#f7c624]">
              Posición en la página (3 opciones)
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(
                [
                  ["top", "Arriba"],
                  ["hero_inline", "En Portada"],
                  ["floating_bottom", "Flotante"],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCintilloPosition(val)}
                  className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition ${
                    cintilloPosition === val
                      ? "border-[#f7c624] bg-[#f7c624] text-black"
                      : "border-white/15 bg-black/60 text-white/75 hover:text-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Formas */}
          <div>
            <label className="block text-[11px] font-semibold text-[#56b4e9]">
              Forma del cintillo (3 estilos)
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(
                [
                  ["banner", "Barra"],
                  ["bug", "Cápsula"],
                  ["card", "Tarjeta"],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCintilloShape(val)}
                  className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition ${
                    cintilloShape === val
                      ? "border-[#56b4e9] bg-[#56b4e9] text-black"
                      : "border-white/15 bg-black/60 text-white/75 hover:text-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Colores + Selector Libre Personalizado */}
          <div>
            <label className="block text-[11px] font-semibold text-white/80">
              Color del cintillo / cápsula (bug)
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(
                [
                  ["spectrum", "ADBA"],
                  ["gold", "Dorado"],
                  ["cyan", "Azul"],
                  ["magenta", "Rosa"],
                  ["emerald", "Verde"],
                  ["custom", "Personalizado"],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCintilloAccent(val)}
                  className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
                    cintilloAccent === val
                      ? "border-white bg-white text-black"
                      : "border-white/15 bg-black/60 text-white/75 hover:text-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {cintilloAccent === "custom" ? (
            <div className="grid gap-3 rounded-2xl border border-[#7dd3fc]/25 bg-[#0a1019]/75 p-4 sm:grid-cols-2 md:col-span-3">
              <label className="flex items-center justify-between gap-3 text-xs text-white/85">
                <span>Color de fondo / borde / ícono</span>
                <span className="inline-flex items-center gap-2">
                  <input
                    type="color"
                    value={cintilloCustomBg}
                    onChange={(e) => setCintilloCustomBg(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded-lg border border-white/20 bg-transparent"
                  />
                  <span className="font-mono-tech text-[11px] text-[#9aa9bc]">
                    {cintilloCustomBg}
                  </span>
                </span>
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-white/85">
                <span>Color del botón CTA</span>
                <span className="inline-flex items-center gap-2">
                  <input
                    type="color"
                    value={cintilloCustomBtn}
                    onChange={(e) => setCintilloCustomBtn(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded-lg border border-white/20 bg-transparent"
                  />
                  <span className="font-mono-tech text-[11px] text-[#9aa9bc]">
                    {cintilloCustomBtn}
                  </span>
                </span>
              </label>
            </div>
          ) : null}
        </div>

        {cintilloMsg ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{cintilloMsg}</span>
          </p>
        ) : null}

        {cintilloErr ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{cintilloErr}</span>
          </p>
        ) : null}

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={cintilloSaving}
            className="inline-flex items-center gap-2 rounded-full bg-[#f7c624] px-6 py-2.5 text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {cintilloSaving ? "Guardando..." : "Guardar Cintillo en Vivo"}
            </span>
          </button>
        </div>
      </form>

      {/* 3. EDITOR DE TEXTOS POR PÁGINA (GUARDADO REAL EN HOSTINGER) */}
      <form
        onSubmit={handleSaveTexts}
        style={{ "--card-glow": "rgba(107, 179, 74, 0.4)" } as React.CSSProperties}
        className="apple-glass rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#6bb34a]">
              <Type className="h-3.5 w-3.5" />
              Editor de Textos por Página (En Vivo)
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-white">
              Modifica títulos, subtítulos y textos de cada sección.
            </h2>
          </div>
          <span className="rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white">
            {customCount} textos personalizados activos
          </span>
        </div>

        {/* Page selector tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("home");
              setTextsMsg(null);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeTab === "home"
                ? "bg-white text-black"
                : "border border-white/15 bg-black/50 text-white/75 hover:text-white"
            }`}
          >
            Portada y Pie
          </button>
          {SERVICE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setTextsMsg(null);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "bg-white text-black"
                  : "border border-white/15 bg-black/50 text-white/75 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          {currentFields.map((field) => {
            const val = getFieldValue(field);
            const isModified = Boolean(texts[field.id]);
            return (
              <div
                key={field.id}
                className="rounded-2xl border border-white/12 bg-black/45 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-white">
                    {field.label}
                  </label>
                  {isModified ? (
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => ({
                          ...prev,
                          [field.id]: field.fallback,
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[#56b4e9] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" /> Restaurar original
                    </button>
                  ) : null}
                </div>
                {field.multiline ? (
                  <textarea
                    rows={3}
                    value={val}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [field.id]: e.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-xl border border-white/18 bg-black/75 p-3 text-xs leading-relaxed text-white focus:border-[#6bb34a] focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [field.id]: e.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-xl border border-white/18 bg-black/75 px-3.5 py-2.5 text-xs text-white focus:border-[#6bb34a] focus:outline-none"
                  />
                )}
              </div>
            );
          })}
        </div>

        {textsMsg ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{textsMsg}</span>
          </p>
        ) : null}

        {textsErr ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{textsErr}</span>
          </p>
        ) : null}

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={textsSaving}
            className="inline-flex items-center gap-2 rounded-full bg-[#6bb34a] px-6 py-2.5 text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {textsSaving ? "Guardando..." : "Guardar Textos en Vivo"}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}
