"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  MessageCircle,
  Send,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";
import {
  AssistantConfig,
  DEFAULT_ASSISTANT_CONFIG,
  resolveSmartAssistantReply,
} from "@/lib/runtime/assistant-config";
import {
  DEFAULT_PRICE_CATALOG,
  PriceItem,
} from "@/lib/runtime/price-catalog";
import {
  buildSmartWhatsAppMessage,
  validateArtworkFile,
} from "@/lib/runtime/whatsapp-intelligence";

/* ============================================================
   ASESOR DE PROYECTOS ADBA — SIN LLAMADAS · CON CALCULADORA REAL
   - 100% controlado desde /admin (/api/assistant-config + /api/prices).
   - CERO promociones inventadas (solo muestra promo si Artur la escribe).
   - Sabe responder precios, multiplicar cantidades, sumar conceptos,
     calcular IVA 16% y anticipo 50%.
   ============================================================ */

type AssistantTab = "chat" | "whatsapp" | "upload";

interface MiniMessage {
  id: string;
  sender: "user" | "assistant";
  badge?: string;
  text: string;
}

export function AdbaAssistant() {
  const {
    profile,
    behavior,
    memory,
    agentOpen,
    closeAgentModal,
    trackWhatsappClick,
    trackQuoteAction,
  } = useExperience();

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<AssistantTab>("chat");
  const [input, setInput] = useState("");
  const [qtyHint, setQtyHint] = useState("");

  const [priceCatalog, setPriceCatalog] = useState<PriceItem[]>(
    DEFAULT_PRICE_CATALOG
  );
  const [assistantConfig, setAssistantConfig] = useState<AssistantConfig>(
    DEFAULT_ASSISTANT_CONFIG
  );
  const [messages, setMessages] = useState<MiniMessage[]>([
    {
      id: "init-1",
      sender: "assistant",
      badge: DEFAULT_ASSISTANT_CONFIG.assistantName,
      text: DEFAULT_ASSISTANT_CONFIG.greeting,
    },
  ]);

  const [uploadStatus, setUploadStatus] = useState<{
    fileName: string;
    valid: boolean;
    message: string;
  } | null>(null);

  const loadedRef = useRef(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Sync navbar "Asesoría" button with this single Assistant drawer
  useEffect(() => {
    if (agentOpen) {
      setOpen(true);
      closeAgentModal();
    }
  }, [agentOpen, closeAgentModal]);

  // Fetch live prices & admin-controlled assistant config on first open
  useEffect(() => {
    if (!open || loadedRef.current) return;
    loadedRef.current = true;

    fetch("/api/prices", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { items?: PriceItem[] }) => {
        if (Array.isArray(d.items) && d.items.length > 0) {
          setPriceCatalog(d.items);
        }
      })
      .catch(() => {});

    fetch("/api/assistant-config", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { config?: AssistantConfig }) => {
        if (d.config) {
          const merged = { ...DEFAULT_ASSISTANT_CONFIG, ...d.config };
          setAssistantConfig(merged);
          setMessages((prev) =>
            prev.length === 1 && prev[0].id === "init-1"
              ? [
                  {
                    id: "init-1",
                    sender: "assistant",
                    badge: merged.assistantName,
                    text: merged.greeting,
                  },
                ]
              : prev
          );
        }
      })
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  // Close dialog cleanly on Escape key (WCAG keyboard accessibility)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const smartWhatsAppText = useMemo(
    () =>
      buildSmartWhatsAppMessage({
        profile,
        behavior,
        memory,
        customQtyHint: qtyHint.trim() || undefined,
      }),
    [profile, behavior, memory, qtyHint]
  );

  const handleSendMessage = (raw: string) => {
    const q = raw.trim();
    if (!q) return;

    const result = resolveSmartAssistantReply(q, priceCatalog, assistantConfig);

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: q },
      {
        id: `a-${Date.now() + 1}`,
        sender: "assistant",
        badge: result.badge,
        text: result.text,
      },
    ]);
    setInput("");
    trackQuoteAction();
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const handleLaunchWhatsApp = () => {
    trackWhatsappClick();
    window.open(
      `https://wa.me/525583938608?text=${encodeURIComponent(smartWhatsAppText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateArtworkFile(file);
    setUploadStatus({
      fileName: file.name,
      valid: check.valid,
      message: check.message,
    });
    if (check.valid) trackQuoteAction();
  };

  return (
    <>
      {/* Floating Dock Trigger — Solid Deep Obsidian (Zero Bleed-Through) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="adba-assistant-dialog"
        className="adba-accent-ring fixed bottom-4 right-4 z-[65] flex items-center gap-2.5 rounded-2xl border border-white/22 bg-[#090c14] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_18px_50px_rgba(0,0,0,0.92)] transition hover:scale-[1.03] sm:bottom-6 sm:right-5 sm:py-3"
      >
        <span
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[#050508]"
          style={{ backgroundColor: "var(--adba-accent)" }}
        >
          {open ? <X className="h-4 w-4" /> : <Compass className="h-4 w-4" />}
        </span>
        <div className="text-left">
          <span className="block leading-none">
            {open ? "Cerrar asesor" : assistantConfig.assistantName}
          </span>
          <span className="mt-0.5 block text-[10px] font-normal text-slate-300">
            {open ? "Ocultar ventana" : "Precios y cotizaciones"}
          </span>
        </div>
      </button>

      {/* Expandable Assistant Drawer — responsive height for short viewports (iPhone SE / tablets) */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="adba-assistant-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="adba-assistant-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-20 right-4 z-[65] flex h-[min(520px,calc(100dvh-6rem))] max-h-[calc(100dvh-6rem)] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#080a10] shadow-[0_32px_95px_rgba(0,0,0,0.98)] sm:bottom-24 sm:right-6"
          >
            {/* Header */}
            <div className="border-b border-white/12 bg-[#0d1019] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Compass
                    className="h-5 w-5"
                    style={{ color: "var(--adba-accent)" }}
                  />
                  <div>
                    <p
                      id="adba-assistant-title"
                      className="font-display text-sm font-semibold text-white"
                    >
                      {assistantConfig.assistantName}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Precios reales · Calculadora instantánea
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar asesor"
                  className="rounded-full bg-white/10 p-1.5 text-white/70 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* 3 Clean Capability Tabs (SIN Llamadas) */}
              <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-white/[0.04] p-1 text-[11px]">
                {[
                  { id: "chat", label: "Precios & Chat", icon: Compass },
                  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
                  { id: "upload", label: "Archivo", icon: Upload },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id as AssistantTab)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium transition ${
                        active
                          ? "bg-white font-semibold text-[#050508]"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4">
              {tab === "chat" ? (
                <div className="space-y-3">
                  {/* ONLY show activePromo if Artur explicitly configured one in /admin */}
                  {assistantConfig.activePromo.trim() ? (
                    <div className="flex items-start gap-2 rounded-xl border border-[#f7c624]/30 bg-[#f7c624]/10 px-3 py-2 text-[11px] text-amber-100">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f7c624]" />
                      <span>{assistantConfig.activePromo}</span>
                    </div>
                  ) : null}

                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.sender === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      {m.badge ? (
                        <span className="mb-1 text-[10px] text-slate-400">
                          {m.badge}
                        </span>
                      ) : null}
                      <div
                        className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.sender === "user"
                            ? "font-semibold text-[#050508]"
                            : "border border-white/14 bg-[#121622] text-white"
                        }`}
                        style={
                          m.sender === "user"
                            ? { backgroundColor: "var(--adba-accent)" }
                            : undefined
                        }
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
              ) : null}

              {tab === "whatsapp" ? (
                <div className="space-y-4 text-xs">
                  <p className="text-slate-300">
                    Envíanos tu cotización directo a nuestro WhatsApp (55 8393
                    8608):
                  </p>

                  <div>
                    <label
                      htmlFor="adba-wa-qty-hint"
                      className="text-[11px] font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Cantidad o detalle (opcional)
                    </label>
                    <input
                      id="adba-wa-qty-hint"
                      type="text"
                      value={qtyHint}
                      onChange={(e) => setQtyHint(e.target.value)}
                      placeholder="Ej. 30 termos DTF UV o paquete web"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-[#070910] p-3.5 leading-relaxed text-slate-200">
                    {smartWhatsAppText}
                  </div>

                  <button
                    type="button"
                    onClick={handleLaunchWhatsApp}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-xs font-bold text-[#042411] transition hover:brightness-110"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enviar por WhatsApp</span>
                  </button>
                </div>
              ) : null}

              {tab === "upload" ? (
                <div className="space-y-4 text-xs">
                  <p className="text-slate-300">
                    Valida al instante si tu logotipo o archivo está listo para
                    producción (AI, PDF, SVG, EPS, PSD o PNG 300 DPI).
                  </p>

                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/[0.02] p-6 text-center transition hover:border-white/40 hover:bg-white/[0.05]">
                    <Upload
                      className="h-6 w-6"
                      style={{ color: "var(--adba-accent)" }}
                    />
                    <span className="font-semibold text-white">
                      Selecciona tu archivo de diseño
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Validación local instantánea · Máx. 50 MB
                    </span>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  {uploadStatus ? (
                    <div
                      className={`rounded-2xl border p-3.5 ${
                        uploadStatus.valid
                          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                          : "border-rose-400/30 bg-rose-400/10 text-rose-200"
                      }`}
                    >
                      <p className="font-semibold">{uploadStatus.fileName}</p>
                      <p className="mt-1 text-[11px]">{uploadStatus.message}</p>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Footer Chat Input + Quick Chips */}
            {tab === "chat" ? (
              <div className="border-t border-white/12 bg-[#0d1019] p-3">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {[
                    "Precios Web",
                    "DTF UV",
                    "DTF Textil",
                    "Impresión",
                    "Promos",
                    "Diseño",
                    "Soporte PC",
                    "Mantenimiento",
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleSendMessage(chip)}
                      className="rounded-full border border-white/18 bg-[#151a28] px-2.5 py-1 text-[10px] font-medium text-white/90 transition hover:border-[#56b4e9]/60 hover:bg-[#1d2538] hover:text-white"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleChatSubmit} className="flex gap-2">
                  <label htmlFor="adba-chat-input" className="sr-only">
                    Escribe tu pregunta sobre precios o cantidades
                  </label>
                  <input
                    id="adba-chat-input"
                    aria-label="Escribe tu pregunta sobre precios o cantidades"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ej: ¿cuánto salen 20 termos? o 15 * 180"
                    className="flex-1 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Enviar mensaje"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#050508]"
                    style={{ backgroundColor: "var(--adba-accent)" }}
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
