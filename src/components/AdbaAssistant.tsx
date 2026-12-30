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
  SmartReplyWhatsappCta,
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
  whatsappCta?: SmartReplyWhatsappCta;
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

  // Sync navbar "Asesoría" button & mobile bottom app bar "Asesor" tab with this Assistant drawer
  useEffect(() => {
    if (agentOpen) {
      setOpen(true);
      closeAgentModal();
    }
  }, [agentOpen, closeAgentModal]);

  useEffect(() => {
    const onToggle = () => setOpen((v) => !v);
    window.addEventListener("adba:toggle-assistant", onToggle);
    return () => window.removeEventListener("adba:toggle-assistant", onToggle);
  }, []);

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
        whatsappCta: result.whatsappCta,
      },
    ]);
    setInput("");
    trackQuoteAction();
  };

  const handleOpenWhatsAppPrefill = (prefill: string) => {
    trackWhatsappClick();
    window.open(
      `https://wa.me/525583938608?text=${encodeURIComponent(prefill)}`,
      "_blank",
      "noopener,noreferrer"
    );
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
      {/* Floating Dock Trigger — Unified ArtStock Obsidian + Crimson (#38bdf8) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="adba-assistant-dialog"
        className="fixed bottom-4 right-4 z-[65] hidden items-center gap-2.5 rounded-2xl border border-white/14 bg-[#101016]/75 px-4 py-2.5 text-xs font-semibold text-[#f4f8fd] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_18px_-12px_rgba(125,211,252,0.2)] backdrop-blur-2xl transition hover:scale-[1.03] hover:border-[#38bdf8]/50 md:bottom-6 md:right-5 md:flex md:py-3"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f1f7ff] text-[#0a1019] shadow-[0_6px_18px_-4px_rgba(125,211,252,0.75)]">
          {open ? <X className="h-4 w-4" /> : <Compass className="h-4 w-4" />}
        </span>
        <div className="text-left">
          <span className="block leading-none">
            {open ? "Cerrar asesor" : assistantConfig.assistantName}
          </span>
          <span className="mt-0.5 block text-[10px] font-normal text-[#9aa9bc]">
            {open ? "Ocultar ventana" : "Precios y cotizaciones"}
          </span>
        </div>
      </button>

      {/* Expandable Assistant Drawer — Unified ArtStock Obsidian + Crimson */}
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
            className="fixed bottom-[82px] right-3 z-[65] flex h-[min(520px,calc(100dvh-7.5rem))] max-h-[calc(100dvh-7.5rem)] w-[calc(100vw-1.5rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-white/14 bg-[#0d1522]/88 shadow-[0_32px_95px_rgba(0,0,0,0.98),0_0_24px_-16px_rgba(125,211,252,0.18)] backdrop-blur-2xl md:bottom-24 md:right-6 md:w-[calc(100vw-2rem)]"
          >
            {/* Header */}
            <div className="border-b border-white/10 bg-[#111a27] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#38bdf8]/15 text-[#7dd3fc] ring-1 ring-[#38bdf8]/40">
                    <Compass className="h-4 w-4" />
                  </span>
                  <div>
                    <p
                      id="adba-assistant-title"
                      className="font-display text-sm font-bold text-[#f4f8fd]"
                    >
                      {assistantConfig.assistantName}
                    </p>
                    <p className="text-[10px] text-[#9aa9bc]">
                      Precios reales · Calculadora instantánea
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar asesor"
                  className="rounded-full border border-white/10 bg-white/[0.05] p-1.5 text-white/70 transition hover:border-[#38bdf8] hover:bg-[#f1f7ff] hover:text-[#0a1019]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* 3 Clean Capability Tabs (SIN Llamadas) */}
              <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#0a1019] p-1 text-[11px]">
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
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-semibold transition ${
                        active
                          ? "bg-[#f1f7ff] text-[#0a1019] shadow-[0_6px_18px_-6px_rgba(125,211,252,0.75)]"
                          : "text-[#9aa9bc] hover:text-white"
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
                    <div className="flex items-start gap-2 rounded-xl border border-[#38bdf8]/40 bg-[#38bdf8]/12 px-3 py-2 text-[11px] text-[#f4f8fd]">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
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
                        <span className="font-mono-tech mb-1 text-[10px] uppercase tracking-wider text-[#9aa9bc]">
                          {m.badge}
                        </span>
                      ) : null}
                      <div
                        className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.sender === "user"
                            ? "bg-[#f1f7ff] font-semibold text-[#0a1019] shadow-[0_8px_22px_-8px_rgba(125,211,252,0.7)]"
                            : "border border-white/10 bg-[#111a27] text-[#f4f8fd]"
                        }`}
                      >
                        {m.text}
                      </div>
                      {m.sender === "assistant" && m.whatsappCta ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenWhatsAppPrefill(m.whatsappCta!.prefill)
                          }
                          className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#f1f7ff] px-3.5 py-2 text-[11px] font-semibold text-[#0a1019] shadow-[0_10px_24px_-8px_rgba(125,211,252,0.75)] transition hover:bg-[#7dd3fc]"
                        >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{m.whatsappCta.label}</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      ) : null}
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
              ) : null}

              {tab === "whatsapp" ? (
                <div className="space-y-4 text-xs">
                  <p className="text-[#9aa9bc]">
                    Cuéntanos brevemente qué necesitas y te abrimos el chat
                    directo de WhatsApp con el mensaje ya listo:
                  </p>

                  <div>
                    <label
                      htmlFor="adba-wa-qty-hint"
                      className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#9aa9bc]"
                    >
                      Cantidad o detalle (opcional)
                    </label>
                    <input
                      id="adba-wa-qty-hint"
                      type="text"
                      value={qtyHint}
                      onChange={(e) => setQtyHint(e.target.value)}
                      placeholder="Ej. 30 termos DTF UV o paquete web"
                      className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#111a27] px-3 py-2 text-xs text-white placeholder:text-[#9aa9bc]/60 focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#111a27] p-3.5 leading-relaxed text-[#f4f8fd]">
                    {smartWhatsAppText}
                  </div>

                  <button
                    type="button"
                    onClick={handleLaunchWhatsApp}
                    className="as-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enviar por WhatsApp</span>
                  </button>
                </div>
              ) : null}

              {tab === "upload" ? (
                <div className="space-y-4 text-xs">
                  <p className="text-[#9aa9bc]">
                    Valida al instante si tu logotipo o archivo está listo para
                    producción (AI, PDF, SVG, EPS, PSD o PNG 300 DPI).
                  </p>

                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/18 bg-[#111a27] p-6 text-center transition hover:border-[#38bdf8] hover:bg-[#162233]">
                    <Upload className="h-6 w-6 text-[#7dd3fc]" />
                    <span className="font-semibold text-white">
                      Selecciona tu archivo de diseño
                    </span>
                    <span className="text-[11px] text-[#9aa9bc]">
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
                          ? "border-[#38bdf8]/45 bg-[#38bdf8]/12 text-[#f4f8fd]"
                          : "border-rose-400/35 bg-rose-500/12 text-rose-200"
                      }`}
                    >
                      <p className="font-semibold">{uploadStatus.fileName}</p>
                      <p className="mt-1 text-[11px] text-[#f4f8fd]/85">
                        {uploadStatus.message}
                      </p>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Footer Chat Input + Quick Chips */}
            {tab === "chat" ? (
              <div className="border-t border-white/10 bg-[#111a27] p-3">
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
                      className="rounded-full border border-white/12 bg-[#162233] px-2.5 py-1 text-[10px] font-medium text-[#f4f8fd]/90 transition hover:border-[#38bdf8] hover:bg-[#f1f7ff]/20 hover:text-[#0a1019]"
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
                    className="flex-1 rounded-xl border border-white/12 bg-[#0a1019] px-3 py-2 text-xs text-white placeholder:text-[#9aa9bc]/60 focus:border-[#38bdf8] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Enviar mensaje"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1f7ff] text-[#0a1019] transition hover:bg-[#7dd3fc]"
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
