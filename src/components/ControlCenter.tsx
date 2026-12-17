"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Factory,
  Globe,
  History,
  Home,
  Megaphone,
  MessageCircle,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import {
  CommandType,
  FullExperiencePackage,
  Hero,
  ProductionJob,
  ProductionJobStatus,
  PromotionType,
  StrategicRecommendation,
  Story,
  Theme,
  WorldMode,
  WorldState,
} from "@/contracts";
import { experienceCommandBus } from "@/lib/command-bus/command-bus";
import { generateSpotlightCampaign } from "@/lib/event-bus/consumers/social-media-director";
import {
  INITIAL_ESCALATED_CHATS,
  INITIAL_PRODUCTION_JOBS,
  validateExperienceSafety,
  WORLD_MODE_PRESETS,
} from "@/lib/runtime/governance";
import { SEO_PAGES } from "@/lib/runtime/seo-factory";
import {
  INITIAL_LESSONS_LEARNED,
  KnowledgeItem,
  loadBusinessKnowledge,
  saveBusinessKnowledge,
} from "@/lib/runtime/knowledge-center";
import { WorldSnapshotRecord } from "@/lib/runtime/world-state-store";

/* ============================================================
   ADBA CONTROL CENTER — Human-Centered Edition (ADR-020 + ADR-021)
   Designed for business decisions in < 30 seconds:
   Inicio · Promociones · Clientes & WhatsApp · Producción
   Sitio Web · Redes Sociales · Estadísticas
   (Technical diagnostics tucked discreetly in Advanced Drawer)
   ============================================================ */

type SectionId =
  | "inicio"
  | "promociones"
  | "clientes"
  | "produccion"
  | "sitio_web"
  | "redes"
  | "conocimiento"
  | "estadisticas"
  | "avanzado";

const HUMAN_MENU: {
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "inicio", label: "Inicio", icon: Home },
  { id: "promociones", label: "Promociones", icon: Tag },
  { id: "clientes", label: "Clientes y WhatsApp", icon: MessageCircle },
  { id: "produccion", label: "Producción", icon: Factory },
  { id: "sitio_web", label: "Sitio Web", icon: Globe },
  { id: "redes", label: "Redes Sociales", icon: Megaphone },
  { id: "conocimiento", label: "Conocimiento", icon: BookOpen },
  { id: "estadisticas", label: "Estadísticas", icon: BarChart3 },
];

const PROD_STAGE_ORDER: ProductionJobStatus[] = [
  "PENDING",
  "DESIGN",
  "APPROVED",
  "PRINTING",
  "FINISHING",
  "DELIVERED",
];

const PROD_STAGE_LABELS: Record<ProductionJobStatus, string> = {
  PENDING: "Pendiente",
  DESIGN: "En Diseño",
  APPROVED: "Aprobado",
  PRINTING: "Producción",
  FINISHING: "Acabados",
  DELIVERED: "Entregado",
};

const HUMAN_FOCUS_MODES: {
  id: WorldMode;
  title: string;
  hint: string;
}[] = [
  { id: "NORMAL", title: "Equilibrado", hint: "Operación diaria balanceada" },
  { id: "SALES", title: "Impulsar Ventas", hint: "Destaca cotizador y promociones" },
  { id: "PORTFOLIO", title: "Mostrar Trabajos", hint: "Destaca casos de éxito primero" },
  { id: "WEB_FOCUS", title: "Prioridad Diseño Web", hint: "Enfoca todo en páginas web" },
  { id: "DTF_FOCUS", title: "Prioridad DTF y Termos", hint: "Enfoca en personalización" },
  { id: "LAUNCH_MODE", title: "Lanzamiento Especial", hint: "Estilo exclusivo de campaña" },
];

export function ControlCenter() {
  const [section, setSection] = useState<SectionId>("inicio");
  const [worldState, setWorldState] = useState<WorldState | null>(null);
  const [snapshots, setSnapshots] = useState<WorldSnapshotRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [jobs, setJobs] = useState<ProductionJob[]>(INITIAL_PRODUCTION_JOBS);
  const [takenChats, setTakenChats] = useState<Record<string, boolean>>({});
  const [recommendations, setRecommendations] = useState<
    StrategicRecommendation[]
  >([]);
  const [builtPackage, setBuiltPackage] =
    useState<FullExperiencePackage | null>(null);
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [newCategory, setNewCategory] = useState("DTF UV");

  const loadWorld = async () => {
    const res = await fetch("/api/world-state", { cache: "no-store" });
    const data = await res.json();
    setWorldState(data.worldState);
    setSnapshots(data.snapshots ?? []);
  };

  useEffect(() => {
    void loadWorld();
    setKnowledgeItems(loadBusinessKnowledge());
    fetch("/api/director/build-experience", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.samplePackage) setBuiltPackage(d.samplePackage);
        if (d?.runtimeCycle?.recommendations) {
          setRecommendations(d.runtimeCycle.recommendations);
        }
      })
      .catch(() => {});
  }, []);

  const persistPatch = async (patch: Partial<WorldState>, note: string) => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/world-state", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...patch, note }),
      });
      const data = await res.json();
      if (res.ok) {
        setWorldState(data.worldState);
        setSnapshots(data.snapshots ?? []);
        setStatusMessage("Cambios publicados en el sitio.");
      } else {
        setStatusMessage(`No se pudo guardar: ${data.error ?? "error"}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = async (snapshotId: number) => {
    setSaving(true);
    try {
      const res = await fetch("/api/world-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rollback", snapshotId }),
      });
      const data = await res.json();
      if (res.ok) {
        setWorldState(data.worldState);
        setSnapshots(data.snapshots ?? []);
        setStatusMessage(`Versión anterior (#${snapshotId}) restaurada.`);
      }
    } finally {
      setSaving(false);
    }
  };

  const advanceJobStage = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        const idx = PROD_STAGE_ORDER.indexOf(j.status);
        const nextStatus =
          PROD_STAGE_ORDER[Math.min(PROD_STAGE_ORDER.length - 1, idx + 1)];
        return { ...j, status: nextStatus };
      })
    );
    setStatusMessage("Pedido actualizado en producción.");
  };

  const previewCampaign = useMemo(() => {
    if (!worldState) return null;
    return generateSpotlightCampaign({
      spotlightHero: worldState.spotlightHero,
      theme: worldState.activeTheme,
      story: worldState.activeStory,
    });
  }, [worldState]);

  const safetyReport = useMemo(() => {
    if (!worldState) return null;
    return validateExperienceSafety({
      worldMode: worldState.worldMode ?? "NORMAL",
      theme: worldState.activeTheme,
      hero: worldState.spotlightHero,
      story: worldState.activeStory,
      hasHero: true,
      hasWhatsAppVisible: true,
      activeOffer: worldState.monthlyOffer,
      genomeLocked: true,
    });
  }, [worldState]);

  if (!worldState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent text-sm text-white/60">
        Cargando panel de ADBA...
      </div>
    );
  }

  const activeJobsCount = jobs.filter((j) => j.status !== "DELIVERED").length;

  return (
    <div className="min-h-screen bg-transparent text-slate-100">
      {/* Clean Business Header */}
      <header className="apple-frosted sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.09]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ver sitio web</span>
            </Link>
            <div>
              <h1 className="font-display text-base font-semibold tracking-wider text-white">
                PANEL ADBA
              </h1>
              <p className="text-[11px] text-slate-400">
                Ventas, promociones, producción y sitio web en un solo lugar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {statusMessage ? (
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                {statusMessage}
              </span>
            ) : null}
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-emerald-300 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Sitio saludable
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Clean Human Sidebar */}
        <aside className="flex flex-col justify-between gap-6 lg:col-span-3">
          <div className="space-y-1.5">
            {HUMAN_MENU.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-xs font-medium transition ${
                    active
                      ? "bg-cyan-400 font-semibold text-[#050508]"
                      : "border border-white/[0.07] bg-white/[0.02] text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Version History (1-Click Undo) */}
          <div className="space-y-3">
            <div className="adba-glass rounded-2xl p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                <History className="h-3.5 w-3.5 text-cyan-400" />
                Historial de cambios
              </p>
              <div className="mt-3 space-y-2">
                {snapshots.slice(0, 4).map((snap) => (
                  <div
                    key={snap.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] p-2.5 text-[11px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">
                        Versión #{snap.id}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">
                        {snap.note}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleRollback(snap.id)}
                      className="shrink-0 rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                      title="Volver a esta versión"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSection("avanzado")}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-[11px] transition ${
                section === "avanzado"
                  ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-300"
                  : "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:text-slate-300"
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Opciones técnicas avanzadas</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9">
          {/* 1. INICIO — "¿Qué está ocurriendo hoy?" */}
          {section === "inicio" ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  ¿Qué está ocurriendo hoy en ADBA?
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Resumen de ventas, promociones activas y pendientes de atención.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "WhatsApps hoy", value: "12", note: "2 esperando asesor" },
                  { label: "Cotizaciones hoy", value: "4", note: "2 por confirmar" },
                  { label: "Pedidos en taller", value: `${activeJobsCount}`, note: "2 urgentes hoy" },
                  { label: "Más solicitado", value: "Diseño Web", note: "4× más cierres" },
                ].map((card) => (
                  <div key={card.label} className="adba-glass rounded-2xl p-4">
                    <p className="text-[11px] text-slate-400">{card.label}</p>
                    <p className="font-display mt-2 text-2xl font-semibold text-white">
                      {card.value}
                    </p>
                    <p className="mt-1 text-[11px] text-cyan-400">{card.note}</p>
                  </div>
                ))}
              </div>

              {/* Active Promotion Card */}
              <div className="adba-glass flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
                <div>
                  <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    {worldState.monthlyOffer.active
                      ? "Promoción Activa en el Sitio"
                      : "Promoción Pausada"}
                  </span>
                  <h3 className="font-display mt-2 text-xl font-semibold text-white">
                    {worldState.monthlyOffer.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {worldState.monthlyOffer.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSection("promociones")}
                  className="shrink-0 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-semibold text-[#050508] hover:brightness-110"
                >
                  Editar promoción
                </button>
              </div>

              {/* Human-Readable Recommendations */}
              <div className="adba-glass rounded-3xl p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Sugerencias para vender más esta semana
                </h3>
                <div className="mt-4 space-y-3">
                  {recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#070910] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {rec.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {rec.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={rec.status === "executed"}
                        onClick={() => {
                          setRecommendations((prev) =>
                            prev.map((item) =>
                              item.id === rec.id
                                ? { ...item, status: "executed" }
                                : item
                            )
                          );
                          void experienceCommandBus.dispatch({
                            commandType: rec.proposedCommand as CommandType,
                            aggregateId: "world-1",
                            payload: { recommendationId: rec.id },
                          });
                          setStatusMessage("Recomendación aplicada.");
                        }}
                        className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
                          rec.status === "executed"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-white text-[#050508] hover:brightness-95"
                        }`}
                      >
                        {rec.status === "executed"
                          ? "Aplicada ✓"
                          : "Aprobar y aplicar"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* 2. PROMOCIONES — Editor visual */}
          {section === "promociones" ? (
            <div className="adba-glass rounded-3xl p-6">
              <h2 className="font-display text-2xl font-semibold text-white">
                Promoción del Mes
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Cambia el texto, el formato o apaga la promoción y se actualizará
                en el sitio al instante.
              </p>

              {/* Live Visual Preview */}
              <div className="mt-5 rounded-2xl border border-cyan-400/25 bg-[#0a0d16] p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">
                  Así lo verá el cliente
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-cyan-400 px-2.5 py-0.5 text-[10px] font-semibold text-[#050508]">
                      Promoción Activa
                    </span>
                    <span className="font-medium text-white">
                      {worldState.monthlyOffer.title}
                    </span>
                  </div>
                  <span className="font-semibold text-cyan-400">
                    {worldState.monthlyOffer.ctaText} →
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-300">
                    Texto principal de la promoción
                  </label>
                  <input
                    type="text"
                    value={worldState.monthlyOffer.title}
                    onChange={(e) =>
                      setWorldState({
                        ...worldState,
                        monthlyOffer: {
                          ...worldState.monthlyOffer,
                          title: e.target.value,
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0c14] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-slate-300">
                      Dónde mostrarla
                    </label>
                    <select
                      value={worldState.monthlyOffer.type}
                      onChange={(e) =>
                        setWorldState({
                          ...worldState,
                          monthlyOffer: {
                            ...worldState.monthlyOffer,
                            type: e.target.value as PromotionType,
                          },
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0c14] px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="banner">Cintillo superior</option>
                      <option value="bug">Tarjeta flotante inferior</option>
                      <option value="floating">Aviso destacado</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-300">
                      Texto del botón
                    </label>
                    <input
                      type="text"
                      value={worldState.monthlyOffer.ctaText}
                      onChange={(e) =>
                        setWorldState({
                          ...worldState,
                          monthlyOffer: {
                            ...worldState.monthlyOffer,
                            ctaText: e.target.value,
                          },
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0c14] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
                  <input
                    type="checkbox"
                    checked={worldState.monthlyOffer.active}
                    onChange={(e) =>
                      setWorldState({
                        ...worldState,
                        monthlyOffer: {
                          ...worldState.monthlyOffer,
                          active: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Mostrar esta promoción en el sitio</span>
                </label>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    persistPatch(
                      { monthlyOffer: worldState.monthlyOffer },
                      "Promoción actualizada"
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-6 py-3 text-xs font-semibold text-[#050508]"
                >
                  <Save className="h-4 w-4" />
                  <span>Guardar y publicar promoción</span>
                </button>
              </div>
            </div>
          ) : null}

          {/* 3. CLIENTES & WHATSAPP */}
          {section === "clientes" ? (
            <div className="adba-glass rounded-3xl p-6">
              <h2 className="font-display text-2xl font-semibold text-white">
                Clientes y Bandeja de WhatsApp
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Personas con alta intención de compra esperando atención directa.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {INITIAL_ESCALATED_CHATS.map((chat) => {
                  const taken = Boolean(takenChats[chat.id]);
                  return (
                    <div
                      key={chat.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#070910] p-5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          {chat.name}
                        </span>
                        <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Probabilidad Alta ({chat.leadScore}%)
                        </span>
                      </div>
                      <p className="mt-1.5 font-medium text-cyan-300">
                        Interesado en: {chat.interest}
                      </p>
                      <p className="mt-2 rounded-xl bg-white/[0.03] p-3 text-slate-300">
                        &ldquo;{chat.preview}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setTakenChats((p) => ({ ...p, [chat.id]: true }));
                          setStatusMessage(`Conversación asignada: ${chat.name}`);
                        }}
                        className={`mt-4 w-full rounded-xl py-2.5 text-xs font-semibold transition ${
                          taken
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-cyan-400 text-[#050508] hover:brightness-110"
                        }`}
                      >
                        {taken ? "Atendiendo conversación ✓" : "Tomar conversación"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* 4. PRODUCCIÓN */}
          {section === "produccion" ? (
            <div className="adba-glass rounded-3xl p-6">
              <h2 className="font-display text-2xl font-semibold text-white">
                Tablero de Producción
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Seguimiento claro desde diseño hasta entrega al cliente.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#070910] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-400">
                        {job.orderCode}
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        {PROD_STAGE_LABELS[job.status]}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-white">
                      {job.customerName}
                    </p>
                    <p className="mt-0.5 text-slate-300">
                      {job.serviceType} · {job.quantityLabel}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                      <span className="text-[11px] text-slate-500">
                        Entrega: {job.dueLabel}
                      </span>
                      {job.status !== "DELIVERED" ? (
                        <button
                          type="button"
                          onClick={() => advanceJobStage(job.id)}
                          className="rounded-lg bg-cyan-400 px-3 py-1.5 text-[11px] font-semibold text-[#050508]"
                        >
                          Siguiente etapa →
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Entregado
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* 5. SITIO WEB — Simple visual controls */}
          {section === "sitio_web" ? (
            <div className="adba-glass rounded-3xl p-6">
              <h2 className="font-display text-2xl font-semibold text-white">
                Apariencia y Enfoque del Sitio Web
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Elige qué quieres priorizar hoy y qué estilo visual verán tus
                visitantes.
              </p>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                {HUMAN_FOCUS_MODES.map((m) => {
                  const preset = WORLD_MODE_PRESETS[m.id];
                  const active = (worldState.worldMode ?? "NORMAL") === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setWorldState({
                          ...worldState,
                          worldMode: m.id,
                          activeTheme: preset.recommendedTheme,
                          spotlightHero: preset.recommendedHero,
                        })
                      }
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? "border-cyan-400/60 bg-cyan-400/10"
                          : "border-white/[0.08] bg-[#070910] hover:border-white/20"
                      }`}
                    >
                      <p className="text-xs font-semibold text-white">
                        {m.title}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">{m.hint}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-medium text-slate-300">
                    Estilo visual
                  </label>
                  <select
                    value={worldState.activeTheme}
                    onChange={(e) =>
                      setWorldState({
                        ...worldState,
                        activeTheme: e.target.value as Theme,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0c14] px-3 py-2.5 text-sm text-white"
                  >
                    <option value="black">Negro y Plata</option>
                    <option value="creator">Estudio Cian y Púrpura</option>
                    <option value="industrial">Industrial Naranja</option>
                    <option value="luxury">Elegante Negro y Oro</option>
                    <option value="neon">Alto Contraste</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">
                    Servicio destacado en portada
                  </label>
                  <select
                    value={worldState.spotlightHero}
                    onChange={(e) =>
                      setWorldState({
                        ...worldState,
                        spotlightHero: e.target.value as Hero,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0c14] px-3 py-2.5 text-sm text-white"
                  >
                    <option value="dtf_uv">Termos DTF UV</option>
                    <option value="dtf_textil">Playeras y Uniformes</option>
                    <option value="branding">Branding e Identidad</option>
                    <option value="printing">Artículos Promocionales</option>
                    <option value="web">Diseño Web</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">
                    Ejemplo de negocio principal
                  </label>
                  <select
                    value={worldState.activeStory}
                    onChange={(e) =>
                      setWorldState({
                        ...worldState,
                        activeStory: e.target.value as Story,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0c14] px-3 py-2.5 text-sm text-white"
                  >
                    <option value="cafeteria">Cafetería</option>
                    <option value="restaurant">Restaurante</option>
                    <option value="medical">Consultorio</option>
                    <option value="corporate">Empresa</option>
                    <option value="entrepreneur">Emprendimiento</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  persistPatch(
                    {
                      worldMode: worldState.worldMode ?? "NORMAL",
                      activeTheme: worldState.activeTheme,
                      spotlightHero: worldState.spotlightHero,
                      activeStory: worldState.activeStory,
                    },
                    `Sitio actualizado (${worldState.spotlightHero})`
                  )
                }
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-6 py-3 text-xs font-semibold text-[#050508]"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? "Publicando..." : "Publicar cambios en el sitio"}</span>
              </button>
            </div>
          ) : null}

          {/* 6. REDES SOCIALES */}
          {section === "redes" && previewCampaign ? (
            <div className="adba-glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    Publicaciones listas para Facebook e Instagram
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Alineadas automáticamente a tu servicio destacado actual (1
                    Reel · 3 Posts · 1 Carrusel · 5 Historias).
                  </p>
                </div>
                <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                  {previewCampaign.posts.length} piezas
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {previewCampaign.posts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#070910] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">
                        {post.headline}
                      </span>
                      <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] uppercase text-slate-300">
                        {post.platform}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                      {post.caption}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* 6.5 CONOCIMIENTO — Business Knowledge Center & Experience Memory */}
          {section === "conocimiento" ? (
            <div className="space-y-6">
              <div className="adba-glass rounded-3xl p-6">
                <h2 className="font-display text-2xl font-semibold text-white">
                  Centro de Conocimiento ADBA
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Cada pregunta frecuente, objeción o aprendizaje de taller se
                  convierte en FAQ, contenido para redes, páginas en Google y
                  entrenamiento oficial del asistente.
                </p>

                {/* Quick Capture Form (Draft) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newQuestion.trim() || !newAnswer.trim()) return;
                    const created: KnowledgeItem = {
                      id: `kn-${Date.now().toString(36)}`,
                      category: newCategory,
                      level: "comercial",
                      status: "draft",
                      question: newQuestion.trim(),
                      answer: newAnswer.trim(),
                      frequency: 1,
                      knowledgeScore: 70,
                      sourceChannel: "Panel ADBA",
                      nextReviewLabel: "En 90 días",
                      proposalTriggered: false,
                    };
                    const next = [created, ...knowledgeItems];
                    setKnowledgeItems(next);
                    saveBusinessKnowledge(next);
                    setNewQuestion("");
                    setNewAnswer("");
                    setStatusMessage("Nuevo conocimiento guardado como borrador.");
                  }}
                  className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-[#070910] p-4 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Pregunta frecuente o duda de cliente..."
                    className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white placeholder:text-slate-500 sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    placeholder="Respuesta oficial recomendada..."
                    className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white placeholder:text-slate-500 sm:col-span-4"
                  />
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0a0c14] px-2.5 py-2 text-xs text-white sm:col-span-2"
                  >
                    <option value="DTF UV">DTF UV</option>
                    <option value="DTF Textil">DTF Textil</option>
                    <option value="Web">Web</option>
                    <option value="Diseño">Diseño</option>
                    <option value="Impresión">Impresión</option>
                    <option value="Ventas">Ventas</option>
                    <option value="Producción">Producción</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-400 px-3 py-2 text-xs font-semibold text-[#050508] sm:col-span-1"
                  >
                    +
                  </button>
                </form>

                {/* Knowledge Items List */}
                <div className="mt-5 space-y-3">
                  {knowledgeItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#070910] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            {item.category}
                          </span>
                          <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                            {item.frequency} veces consultada
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Nivel: {item.level} · Revisión: {item.nextReviewLabel}
                          </span>
                        </div>

                        {item.status !== "published" ? (
                          <button
                            type="button"
                            onClick={() => {
                              const next = knowledgeItems.map((k) =>
                                k.id === item.id
                                  ? { ...k, status: "published" as const }
                                  : k
                              );
                              setKnowledgeItems(next);
                              saveBusinessKnowledge(next);
                              setStatusMessage(
                                "Conocimiento aprobado y publicado para FAQ, SEO y Asistente."
                              );
                            }}
                            className="rounded-lg bg-cyan-400 px-3 py-1 text-[11px] font-semibold text-[#050508]"
                          >
                            Aprobar y publicar
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-emerald-400">
                            Publicado ✓
                          </span>
                        )}
                      </div>

                      <p className="mt-2.5 text-sm font-semibold text-white">
                        {item.question}
                      </p>
                      <p className="mt-1 leading-relaxed text-slate-300">
                        {item.answer}
                      </p>

                      {item.proposalTriggered ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-2.5 text-[11px]">
                          <span className="text-amber-300">
                            Alta frecuencia detectada → Sugerencia automática:
                          </span>
                          <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-slate-200">
                            FAQ Oficial
                          </span>
                          <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-slate-200">
                            Landing Google
                          </span>
                          <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-slate-200">
                            Post FB / IG
                          </span>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* Experience Memory: Lessons Learned */}
              <div className="adba-glass rounded-3xl p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  Lecciones Aprendidas del Negocio
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {INITIAL_LESSONS_LEARNED.map((les) => (
                    <div
                      key={les.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#070910] p-4 text-xs"
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                        {les.category}
                      </span>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {les.title}
                      </p>
                      <p className="mt-2 text-slate-400">
                        <strong className="text-slate-200">Qué ocurrió:</strong>{" "}
                        {les.whatHappened}
                      </p>
                      <p className="mt-1 text-slate-400">
                        <strong className="text-slate-200">Decisión:</strong>{" "}
                        {les.decisionTaken}
                      </p>
                      <p className="mt-2 font-semibold text-emerald-300">
                        Resultado: {les.measuredResult}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* 7. ESTADÍSTICAS — Plain business insights */}
          {section === "estadisticas" ? (
            <div className="space-y-6">
              <div className="adba-glass rounded-3xl p-6">
                <h2 className="font-display text-2xl font-semibold text-white">
                  Lo que mejor está funcionando esta semana
                </h2>
                <div className="mt-4 space-y-3 text-sm text-slate-200">
                  {[
                    "La promoción de Diseño Web generó 4× más solicitudes que otras secciones esta semana.",
                    "Instagram atrajo más mensajes por Termos DTF UV que Facebook.",
                    "Las personas que arman su paquete de Cafetería solicitan cotización con el doble de frecuencia.",
                  ].map((insight) => (
                    <div
                      key={insight}
                      className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#070910] p-4 text-xs"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                      <span>{insight}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="adba-glass rounded-3xl p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  Páginas locales activas en Google (CDMX)
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {SEO_PAGES.map((page) => (
                    <Link
                      key={page.id}
                      href={`/servicios/${page.slug}`}
                      className="rounded-2xl border border-white/[0.08] bg-[#070910] p-4 transition hover:border-cyan-400/40"
                    >
                      <p className="text-xs font-semibold text-white">
                        {page.h1}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-cyan-400">
                        /servicios/{page.slug} →
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* OPCIONES TÉCNICAS AVANZADAS (Hidden from daily business flow) */}
          {section === "avanzado" ? (
            <div className="adba-glass rounded-3xl p-6">
              <h2 className="font-display text-xl font-semibold text-white">
                Diagnóstico Técnico Avanzado (Solo Equipo Técnico)
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Verificación de reglas de seguridad y paquete JSON entregado al
                frontend (`GET /api/v1/experience`).
              </p>

              {safetyReport ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {safetyReport.checks.map((c) => (
                    <div
                      key={c.ruleId}
                      className="rounded-xl border border-white/10 bg-[#070910] p-3 text-xs"
                    >
                      <p className="font-semibold text-white">{c.ruleName}</p>
                      <p className="mt-0.5 text-[11px] text-emerald-300">
                        {c.detail}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              {builtPackage ? (
                <pre className="mt-5 max-h-96 overflow-auto rounded-2xl border border-white/10 bg-[#05060b] p-4 font-mono text-[11px] text-slate-300">
                  {JSON.stringify(builtPackage, null, 2)}
                </pre>
              ) : null}
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
