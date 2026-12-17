"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Plus,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import {
  AssistantConfig,
  AssistantCustomRule,
  DEFAULT_ASSISTANT_CONFIG,
  resolveSmartAssistantReply,
} from "@/lib/runtime/assistant-config";
import { DEFAULT_PRICE_CATALOG, PriceItem } from "@/lib/runtime/price-catalog";

/* ============================================================
   CONTROL TOTAL DEL ASESOR EN VIVO (PARA /admin)
   - Edita saludo, promoción activa (vacía = sin promoción),
     horarios, dirección, anticipo, entregas y mensaje WhatsApp.
   - Agrega/edita/elimina reglas personalizadas (Palabras clave → Respuesta).
   - Incluye probador en vivo con tus precios reales y calculadora.
   ============================================================ */

export function AssistantManagerPanel() {
  const [config, setConfig] = useState<AssistantConfig>(DEFAULT_ASSISTANT_CONFIG);
  const [priceCatalog, setPriceCatalog] = useState<PriceItem[]>(DEFAULT_PRICE_CATALOG);
  const [saving, setSaving] = useState(false);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Add new custom rule inputs
  const [ruleTitle, setRuleTitle] = useState("");
  const [ruleKeywords, setRuleKeywords] = useState("");
  const [ruleAnswer, setRuleAnswer] = useState("");

  // Live tester
  const [testInput, setTestInput] = useState("¿Cuánto salen 20 termos con IVA?");
  const [testReply, setTestReply] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/assistant-config", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { config?: AssistantConfig }) => {
        if (d.config) setConfig({ ...DEFAULT_ASSISTANT_CONFIG, ...d.config });
      })
      .catch(() => {});

    fetch("/api/prices", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { items?: PriceItem[] }) => {
        if (Array.isArray(d.items) && d.items.length > 0) {
          setPriceCatalog(d.items);
        }
      })
      .catch(() => {});
  }, []);

  const persistConfig = async (nextConfig: AssistantConfig, msg: string) => {
    setSaving(true);
    setOkMsg(null);
    setErrMsg(null);
    try {
      const res = await fetch("/api/assistant-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: nextConfig }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        config?: AssistantConfig;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setErrMsg(data.error || "No se pudo guardar la configuración del Asesor.");
        return;
      }
      if (data.config) setConfig(data.config);
      setOkMsg(msg);
    } catch {
      setErrMsg("Error de conexión al guardar configuración del Asesor.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMain = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistConfig(
      config,
      "Configuración del Asesor guardada en vivo. Ya responde con estos datos."
    );
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleKeywords.trim() || !ruleAnswer.trim()) return;
    const nextRule: AssistantCustomRule = {
      id: `rule-${Date.now().toString(36)}`,
      title: ruleTitle.trim() || "Respuesta personalizada",
      keywords: ruleKeywords.trim(),
      answer: ruleAnswer.trim(),
    };
    const nextConfig: AssistantConfig = {
      ...config,
      customRules: [nextRule, ...(config.customRules || [])],
    };
    setConfig(nextConfig);
    setRuleTitle("");
    setRuleKeywords("");
    setRuleAnswer("");
    await persistConfig(nextConfig, `Regla "${nextRule.title}" agregada y guardada.`);
  };

  const handleDeleteRule = async (id: string) => {
    const nextConfig: AssistantConfig = {
      ...config,
      customRules: (config.customRules || []).filter((r) => r.id !== id),
    };
    setConfig(nextConfig);
    await persistConfig(nextConfig, "Regla eliminada y guardada.");
  };

  const handleTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testInput.trim()) return;
    const res = resolveSmartAssistantReply(testInput, priceCatalog, config);
    setTestReply(`[${res.badge}]\n${res.text}`);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6 lg:px-8">
      <div
        style={{ "--card-glow": "rgba(124, 58, 237, 0.45)" } as React.CSSProperties}
        className="apple-glass rounded-[30px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#a78bfa]">
              <Bot className="h-3.5 w-3.5" />
              Control Total del Asesor Inteligente
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-white">
              Controla qué responde, quita o pon promociones y prueba sus cálculos.
            </h2>
          </div>
          <span className="rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white">
            Calculadora de precios + IVA activa
          </span>
        </div>

        {okMsg ? (
          <p className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-400/10 px-4 py-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{okMsg}</span>
          </p>
        ) : null}

        {errMsg ? (
          <p className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errMsg}</span>
          </p>
        ) : null}

        {/* MAIN CONFIG FORM */}
        <form onSubmit={handleSaveMain} className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-white/80">
              Mensaje de bienvenida del Asesor
            </label>
            <textarea
              rows={2}
              value={config.greeting}
              onChange={(e) => setConfig({ ...config, greeting: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 p-3 text-xs text-white focus:border-[#a78bfa] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-[#f7c624]">
              Promoción vigente del Asesor (Déjalo VACÍO si no tienes promoción activa)
            </label>
            <input
              type="text"
              value={config.activePromo}
              onChange={(e) => setConfig({ ...config, activePromo: e.target.value })}
              placeholder="Vacío = el Asesor NO anuncia ninguna promoción"
              className="mt-1.5 w-full rounded-xl border border-[#f7c624]/35 bg-black/65 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#f7c624] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-white/80">
              Horario de atención
            </label>
            <input
              type="text"
              value={config.hours}
              onChange={(e) => setConfig({ ...config, hours: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#a78bfa] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-white/80">
              Tiempos de entrega
            </label>
            <input
              type="text"
              value={config.deliveryTime}
              onChange={(e) =>
                setConfig({ ...config, deliveryTime: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#a78bfa] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-white/80">
              Política de pago / anticipo
            </label>
            <input
              type="text"
              value={config.depositPolicy}
              onChange={(e) =>
                setConfig({ ...config, depositPolicy: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#a78bfa] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-white/80">
              Mensaje cuando no conoce la respuesta (escalación a WhatsApp)
            </label>
            <input
              type="text"
              value={config.fallbackMessage}
              onChange={(e) =>
                setConfig({ ...config, fallbackMessage: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#a78bfa] focus:outline-none"
            />
          </div>

          <div className="flex justify-end md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#a78bfa] px-6 py-2.5 text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Guardando..." : "Guardar Respuestas del Asesor"}</span>
            </button>
          </div>
        </form>

        {/* CUSTOM Q&A RULES + LIVE SIMULATOR */}
        <div className="mt-8 grid gap-6 border-t border-white/12 pt-6 lg:grid-cols-12">
          {/* LEFT: ADD & LIST CUSTOM RULES */}
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#56b4e9]">
              Respuestas personalizadas (Si el cliente dice X → Responde Y)
            </p>

            <form
              onSubmit={handleAddRule}
              className="space-y-2.5 rounded-2xl border border-white/14 bg-black/50 p-4"
            >
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={ruleTitle}
                  onChange={(e) => setRuleTitle(e.target.value)}
                  placeholder="Título (ej. Facturación CFDI)"
                  className="rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={ruleKeywords}
                  onChange={(e) => setRuleKeywords(e.target.value)}
                  placeholder="Palabras clave separadas por coma (ej. factura, cfdi, rfc)"
                  className="rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                required
                value={ruleAnswer}
                onChange={(e) => setRuleAnswer(e.target.value)}
                placeholder="Respuesta exacta que dará el Asesor..."
                className="w-full rounded-xl border border-white/15 bg-black/75 p-3 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#56b4e9]/45 bg-[#56b4e9]/20 px-4 py-2 text-xs font-bold text-[#56b4e9] hover:bg-[#56b4e9]/30"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Agregar regla de respuesta</span>
              </button>
            </form>

            <div className="space-y-2">
              {(config.customRules || []).map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-white/12 bg-black/45 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{rule.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#56b4e9]">
                      Detecta: {rule.keywords}
                    </p>
                    <p className="mt-1 text-white/75">{rule.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRule(rule.id)}
                    title="Eliminar regla"
                    className="rounded-lg border border-white/12 bg-white/5 p-1.5 text-white/50 hover:border-rose-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: LIVE TESTER */}
          <div className="rounded-2xl border border-white/14 bg-black/55 p-4 lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Probar Asesor y Calculadora aquí
            </p>
            <p className="mt-1 text-[11px] text-white/60">
              Prueba preguntas de precios, cuentas (ej. &ldquo;15 playeras y 2 metros dtf&rdquo; o &ldquo;25 * 180 con IVA&rdquo;) o tus reglas.
            </p>

            <form onSubmit={handleTest} className="mt-3 flex gap-2">
              <input
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                className="flex-1 rounded-xl border border-white/15 bg-black/80 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400 text-black hover:brightness-110"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {testReply ? (
              <div className="mt-3 whitespace-pre-line rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3.5 text-xs leading-relaxed text-emerald-100">
                {testReply}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
