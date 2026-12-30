"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Globe2,
  MessageCircle,
  RefreshCw,
  Save,
  Share2,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { isSelfExcluded, setSelfExcluded } from "@/lib/analytics-client";

interface AnalyticsConfig {
  enabled: boolean;
  ga4Id: string;
  metaPixelId: string;
  excludedIpCount?: number;
  currentIpExcluded?: boolean;
  updatedAt: string | null;
}

interface AnalyticsStats {
  totals: {
    uniqueVisitors?: number;
    pageViews: number;
    whatsappClicks: number;
    socialClicks: number;
    assistantOpens: number;
    demoViews: number;
    promoClicks: number;
  };
  byDevice?: { mobile: number; desktop: number };
  bySource: Record<string, number>;
  bySocial: Record<string, number>;
  byPath: Record<string, number>;
  byDay: Record<string, { views: number; uniques?: number; whatsapp: number; social: number }>;
  recentEvents: Array<{
    ts: string;
    type: string;
    path: string;
    source: string;
    label: string;
  }>;
  updatedAt: string;
}

const SOURCE_LABELS: Array<{ key: string; label: string; color: string }> = [
  { key: "facebook", label: "Facebook", color: "#00e5ff" },
  { key: "instagram", label: "Instagram", color: "#ff6700" },
  { key: "tiktok", label: "TikTok", color: "#7dd3fc" },
  { key: "google", label: "Google", color: "#38bdf8" },
  { key: "direct", label: "Directo", color: "#94a3b8" },
  { key: "other", label: "Otros", color: "#64748b" },
];

export function AnalyticsManagerPanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [enabled, setEnabled] = useState(true);
  const [ga4Id, setGa4Id] = useState("");
  const [metaPixelId, setMetaPixelId] = useState("");
  const [excludedIpCount, setExcludedIpCount] = useState(0);
  const [currentIpExcluded, setCurrentIpExcluded] = useState(false);
  const [browserExcluded, setBrowserExcluded] = useState(true);
  const [stats, setStats] = useState<AnalyticsStats | null>(null);

  // Automatically exclude this admin browser from inflating visitor stats
  useEffect(() => {
    setSelfExcluded(true);
    setBrowserExcluded(isSelfExcluded());
  }, []);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics", {
        cache: "no-store",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "No se pudo cargar la telemetría.");
      } else {
        const cfg: AnalyticsConfig | undefined = data?.config;
        if (cfg) {
          setEnabled(cfg.enabled !== false);
          setGa4Id(cfg.ga4Id || "");
          setMetaPixelId(cfg.metaPixelId || "");
          setExcludedIpCount(cfg.excludedIpCount ?? 0);
          setCurrentIpExcluded(Boolean(cfg.currentIpExcluded));
        }
        if (data?.stats) {
          setStats(data.stats);
        }
      }
    } catch {
      setError("Error de red al consultar /api/analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/analytics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          enabled,
          ga4Id: ga4Id.trim(),
          metaPixelId: metaPixelId.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Error al guardar configuración.");
      } else {
        setNotice("Configuración de analítica guardada en vivo.");
        if (data?.stats) setStats(data.stats);
      }
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setSaving(false);
    }
  };

  const handleExcludeMyIp = async () => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      setSelfExcluded(true);
      setBrowserExcluded(true);
      const res = await fetch("/api/analytics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action: "exclude_my_ip" }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentIpExcluded(true);
        setExcludedIpCount(data?.config?.excludedIpCount ?? excludedIpCount + 1);
        setNotice("Listo: tu red/IP actual y este navegador quedaron excluidos. Tus visitas nunca se contarán (ni en incógnito).");
      } else {
        setError(data?.error || "No se pudo excluir tu IP actual.");
      }
    } catch {
      setError("Error de red al guardar la exclusión.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("¿Reiniciar los contadores acumulados de visitas y clics a cero?")) {
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/analytics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action: "reset_stats" }),
      });
      const data = await res.json();
      if (res.ok && data?.stats) {
        setStats(data.stats);
        setNotice("Contadores reiniciados a cero.");
      } else {
        setError(data?.error || "No se pudieron reiniciar los contadores.");
      }
    } catch {
      setError("Error de red al reiniciar.");
    } finally {
      setSaving(false);
    }
  };

  const totals = stats?.totals ?? {
    uniqueVisitors: 0,
    pageViews: 0,
    whatsappClicks: 0,
    socialClicks: 0,
    assistantOpens: 0,
    demoViews: 0,
    promoClicks: 0,
  };
  const uniqueVisitors = totals.uniqueVisitors ?? 0;
  const mobileViews = stats?.byDevice?.mobile ?? 0;
  const desktopViews = stats?.byDevice?.desktop ?? 0;

  const conversionRate =
    totals.pageViews > 0
      ? ((totals.whatsappClicks / totals.pageViews) * 100).toFixed(1)
      : "0.0";

  const sourceTotal = useMemo(() => {
    if (!stats?.bySource) return 0;
    return Object.values(stats.bySource).reduce((a, b) => a + (b || 0), 0);
  }, [stats]);

  const topPaths = useMemo(() => {
    if (!stats?.byPath) return [];
    return Object.entries(stats.byPath)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [stats]);

  const last7Days = useMemo(() => {
    if (!stats?.byDay) return [];
    return Object.entries(stats.byDay)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7);
  }, [stats]);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#38bdf8]/30 bg-[#111a27]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#00e5ff]">
              Telemetría en Vivo · GA4 + Meta Pixel
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#f4f8fd]">
              Visitas, Origen de Redes y Clics a WhatsApp
            </h2>
            <p className="mt-1 text-xs text-[#9aa9bc]">
              Mide automáticamente tráfico desde Facebook, Instagram, TikTok, Google y clics en
              WhatsApp / `/w/`, sin cookies. Además puedes conectar tu ID de GA4 y Meta Pixel.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAnalytics}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#162233] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#00e5ff] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#00e5ff] ${loading ? "animate-spin" : ""}`} />
              <span>Actualizar</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#162233] px-3.5 py-2 text-xs font-medium text-[#9aa9bc] transition hover:border-red-400/60 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>
        </div>

        {/* Self-Exclusion & Bot-Filter Status Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7dd3fc]/25 bg-[#0a1019]/75 px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#f4f8fd]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
            <span>
              <strong>Filtro activo (solo personas reales):</strong> ignora bots, tu sesión de admin
              {browserExcluded ? ", este navegador" : ""}
              {currentIpExcluded
                ? " y tu red/IP actual (incluso en incógnito)."
                : `. (${excludedIpCount} red/IP excluida${excludedIpCount === 1 ? "" : "s"}).`}
            </span>
          </div>

          {!currentIpExcluded ? (
            <button
              type="button"
              onClick={handleExcludeMyIp}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f7ff] px-3.5 py-1.5 text-[11px] font-bold text-[#0a1019] transition hover:bg-white disabled:opacity-60"
            >
              <span>Excluir mi red/IP actual</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> Tu red actual ya está excluida
            </span>
          )}
        </div>

        {/* KPI Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <div className="rounded-2xl border border-[#7dd3fc]/35 bg-[#162233]/90 p-4">
            <div className="flex items-center justify-between text-xs text-[#bae6fd]">
              <span>Personas reales</span>
              <Users className="h-4 w-4 text-[#7dd3fc]" />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-white">
              {uniqueVisitors.toLocaleString("es-MX")}
            </p>
            <p className="mt-1 text-[11px] text-[#9aa9bc]">
              Móvil: <strong className="text-[#f4f8fd]">{mobileViews}</strong> · PC:{" "}
              <strong className="text-[#f4f8fd]">{desktopViews}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0a1019]/75 p-4">
            <div className="flex items-center justify-between text-xs text-[#9aa9bc]">
              <span>Páginas vistas</span>
              <Activity className="h-4 w-4 text-[#00e5ff]" />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-white">
              {totals.pageViews.toLocaleString("es-MX")}
            </p>
            <p className="mt-1 text-[11px] text-[#9aa9bc]">
              Demos vistas: <strong className="text-[#f4f8fd]">{totals.demoViews}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-[#38bdf8]/35 bg-[#162233]/90 p-4">
            <div className="flex items-center justify-between text-xs text-[#bae6fd]">
              <span>Clics a WhatsApp</span>
              <MessageCircle className="h-4 w-4 text-[#7dd3fc]" />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-white">
              {totals.whatsappClicks.toLocaleString("es-MX")}
            </p>
            <p className="mt-1 text-[11px] text-[#bae6fd]">
              Conversión: <strong>{conversionRate}%</strong> · Cintillo: {totals.promoClicks}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0a1019]/75 p-4">
            <div className="flex items-center justify-between text-xs text-[#9aa9bc]">
              <span>Clics a tus redes</span>
              <Share2 className="h-4 w-4 text-[#ff6700]" />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-white">
              {totals.socialClicks.toLocaleString("es-MX")}
            </p>
            <p className="mt-1 text-[11px] text-[#9aa9bc]">
              FB {stats?.bySocial?.facebook ?? 0} · IG {stats?.bySocial?.instagram ?? 0} · TT{" "}
              {stats?.bySocial?.tiktok ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0a1019]/75 p-4">
            <div className="flex items-center justify-between text-xs text-[#9aa9bc]">
              <span>Integraciones externas</span>
              <Globe2 className="h-4 w-4 text-[#00e5ff]" />
            </div>
            <p className="mt-2 font-display text-lg font-bold text-white">
              {ga4Id ? "GA4 Activo" : "GA4 Sin ID"}
            </p>
            <p className="mt-1 text-[11px] text-[#9aa9bc]">
              {metaPixelId ? `Pixel: ${metaPixelId}` : "Meta Pixel: Sin ID (opcional)"}
            </p>
          </div>
        </div>

        {/* Breakdown: Traffic Sources + Top Pages */}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#0a1019]/70 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <BarChart3 className="h-4 w-4 text-[#00e5ff]" />
              Origen de visitas (Facebook, Instagram, TikTok, Google)
            </h3>
            <div className="mt-4 space-y-3">
              {SOURCE_LABELS.map((s) => {
                const count = stats?.bySource?.[s.key] ?? 0;
                const pct = sourceTotal > 0 ? Math.round((count / sourceTotal) * 100) : 0;
                return (
                  <div key={s.key}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#f4f8fd]">{s.label}</span>
                      <span className="font-mono-tech text-[#9aa9bc]">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: s.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0a1019]/70 p-5">
            <h3 className="text-sm font-bold text-white">Páginas más visitadas & últimos días</h3>
            {topPaths.length === 0 ? (
              <p className="mt-3 text-xs text-[#9aa9bc]">
                Aún no hay visitas registradas desde el último reinicio. En cuanto entren clientes
                verás aquí las rutas más vistas (/, /estados/web, /w/, etc.).
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {topPaths.map(([p, c]) => (
                  <div
                    key={p}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-[#111a27] px-3 py-2 text-xs"
                  >
                    <span className="font-mono-tech text-[#f4f8fd]">{p}</span>
                    <span className="font-semibold text-[#00e5ff]">{c} visitas</span>
                  </div>
                ))}
              </div>
            )}

            {last7Days.length > 0 ? (
              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9aa9bc]">
                  Actividad reciente por día (CDMX)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {last7Days.map(([day, vals]) => (
                    <div
                      key={day}
                      className="rounded-lg border border-white/5 bg-[#111a27] px-2.5 py-1.5 text-[11px]"
                    >
                      <p className="font-mono-tech text-[#9aa9bc]">{day.slice(5)}</p>
                      <p className="text-white">
                        {vals.views} vis · <span className="text-[#7dd3fc]">{vals.whatsapp} WA</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* GA4 + Meta Pixel Config Form */}
        <form
          onSubmit={handleSaveConfig}
          className="mt-6 rounded-2xl border border-white/10 bg-[#0a1019]/70 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Conectar Google Analytics 4 y Meta Pixel (opcional)
              </h3>
              <p className="text-xs text-[#9aa9bc]">
                Pega tu Measurement ID de GA4 o tu Pixel ID de Meta Ads y guárdalo aquí mismo; el
                sitio dispara automáticamente `page_view`, `generate_lead` y `Contact` al tocar
                WhatsApp.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-white">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#38bdf8]"
              />
              <span>Medición activa</span>
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="adba-ga4-id"
                className="block text-xs font-semibold text-[#f4f8fd]"
              >
                Google Analytics 4 (Measurement ID)
              </label>
              <input
                id="adba-ga4-id"
                type="text"
                value={ga4Id}
                onChange={(e) => setGa4Id(e.target.value)}
                placeholder="Ej. G-ABC123DEF4"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111a27] px-3.5 py-2.5 font-mono-tech text-xs text-white placeholder:text-white/30 focus:border-[#00e5ff] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="adba-meta-pixel-id"
                className="block text-xs font-semibold text-[#f4f8fd]"
              >
                Meta Pixel ID (Facebook / Instagram Ads)
              </label>
              <input
                id="adba-meta-pixel-id"
                type="text"
                value={metaPixelId}
                onChange={(e) => setMetaPixelId(e.target.value)}
                placeholder="Ej. 123456789012345"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111a27] px-3.5 py-2.5 font-mono-tech text-xs text-white placeholder:text-white/30 focus:border-[#38bdf8] focus:outline-none"
              />
            </div>
          </div>

          {error ? (
            <p className="mt-3 text-xs font-medium text-red-400">{error}</p>
          ) : null}
          {notice ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#00e5ff]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{notice}</span>
            </p>
          ) : null}

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#f1f7ff] px-5 py-2.5 text-xs font-bold text-[#0a1019] transition hover:bg-white disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Guardando..." : "Guardar analítica"}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
