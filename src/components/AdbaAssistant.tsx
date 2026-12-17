"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  MessageCircle,
  PhoneCall,
  Send,
  Upload,
  X,
} from "lucide-react";
import { useExperience } from "@/context/ExperienceProvider";
import { experienceCommandBus } from "@/lib/command-bus/command-bus";
import { generateAgentReply } from "@/lib/experience-os/agent-director";
import {
  buildSmartWhatsAppMessage,
  qualifyLead,
  queryKnowledgeBase,
  validateArtworkFile,
} from "@/lib/runtime/whatsapp-intelligence";
import { captureCustomerQuestion } from "@/lib/runtime/knowledge-center";
import {
  DEFAULT_PRICE_CATALOG,
  formatPriceReplyForAssistant,
  PriceItem,
  searchPriceCatalog,
} from "@/lib/runtime/price-catalog";

type AssistantTab = "chat" | "whatsapp" | "upload" | "call";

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
    unlockDiscovery,
  } = useExperience();

  const [open, setOpen] = useState(false);

  // Unify navbar "Asesoría" button with this single Assistant drawer
  useEffect(() => {
    if (agentOpen) {
      setOpen(true);
      closeAgentModal();
    }
  }, [agentOpen, closeAgentModal]);
  const [tab, setTab] = useState<AssistantTab>("chat");
  const [input, setInput] = useState("");
  const [qtyHint, setQtyHint] = useState("");
  const [priceCatalog, setPriceCatalog] = useState<PriceItem[]>(
    DEFAULT_PRICE_CATALOG
  );

  const pricesLoadedRef = React.useRef(false);

  useEffect(() => {
    if (!open || pricesLoadedRef.current) return;
    pricesLoadedRef.current = true;
    fetch("/api/prices")
      .then((r) => r.json())
      .then((d: { items?: PriceItem[] }) => {
        if (Array.isArray(d.items) && d.items.length > 0) {
          setPriceCatalog(d.items);
        }
      })
      .catch(() => {
        // use default catalog
      });
  }, [open]);
  const [messages, setMessages] = useState<MiniMessage[]>([
    {
      id: "init-1",
      sender: "assistant",
      badge: "Asesor ADBA",
      text: "Hola, soy el Asesor de ADBA ad. Te ayudo con precios de Páginas Web, Impresión Digital Konica Minolta (33–120 cm), DTF UV, DTF Textil, Diseño, Promocionales y Soporte PC. Si necesitas una cotización especial, te paso directo a nuestro WhatsApp con agente 24/7 y atención humana.",
    },
  ]);

  const [uploadStatus, setUploadStatus] = useState<{
    fileName: string;
    valid: boolean;
    message: string;
  } | null>(null);

  const [callName, setCallName] = useState("");
  const [callPhone, setCallPhone] = useState("");
  const [callSlot, setCallSlot] = useState("Hoy por la tarde");
  const [callRequested, setCallRequested] = useState(false);

  const qualification = useMemo(
    () =>
      qualifyLead({
        conversationId: `conv-${memory.visitorId}`,
        behavior,
        conversionScore: profile.conversionScore,
        messageCount: messages.filter((m) => m.sender === "user").length,
        requestedCall: callRequested,
      }),
    [memory.visitorId, behavior, profile.conversionScore, messages, callRequested]
  );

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

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;

    const priceCheck = searchPriceCatalog(q, priceCatalog);
    const kbMatch = queryKnowledgeBase(q);
    let replyText: string;
    let badge: string;

    if (priceCheck.isPriceIntent && priceCheck.matches.length > 0) {
      replyText = formatPriceReplyForAssistant(priceCheck.matches);
      badge = "Precios ADBA";
    } else if (priceCheck.isPriceIntent && priceCheck.matches.length === 0) {
      replyText = formatPriceReplyForAssistant([]);
      badge = "Cotización WhatsApp";
    } else if (kbMatch) {
      replyText = kbMatch.answer;
      badge = "Asesor ADBA";
    } else {
      const routed = generateAgentReply(q, profile.conversionState);
      replyText = routed.content;
      badge = "Asesor ADBA";
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: q },
      { id: `a-${Date.now() + 1}`, sender: "assistant", badge, text: replyText },
    ]);
    // Knowledge Flywheel: capture customer question into Business Knowledge Center
    captureCustomerQuestion(q, kbMatch ? kbMatch.category.toUpperCase() : "Ventas");
    setInput("");
    trackQuoteAction();

    if (qualification.escalationRequired) {
      void experienceCommandBus.dispatch({
        commandType: "ESCALATE_HOT_LEAD",
        aggregateId: memory.visitorId,
        payload: {
          leadScore: qualification.leadScore,
          intent: qualification.intent,
          trigger: "assistant_chat",
        },
        priority: 120,
      });
    }
  };

  const handleLaunchWhatsApp = () => {
    trackWhatsappClick();
    unlockDiscovery(
      "whatsapp-intelligence",
      "Mensaje inteligente de WhatsApp generado con contexto"
    );
    void experienceCommandBus.dispatch({
      commandType: "ESCALATE_HOT_LEAD",
      aggregateId: memory.visitorId,
      payload: {
        channel: "whatsapp",
        intent: behavior.primaryIntent,
        messagePreview: smartWhatsAppText.slice(0, 80),
      },
      priority: 120,
    });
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
    if (check.valid) {
      trackQuoteAction();
      unlockDiscovery("artwork-prepress", `Arte pre-validado: ${file.name}`);
    }
  };

  const handleCallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callName.trim() || !callPhone.trim()) return;
    setCallRequested(true);
    trackQuoteAction();
    void experienceCommandBus.dispatch({
      commandType: "ESCALATE_HOT_LEAD",
      aggregateId: memory.visitorId,
      payload: {
        channel: "callback",
        name: callName,
        phone: callPhone,
        slot: callSlot,
      },
      priority: 130,
    });
  };

  return (
    <>
      {/* Omnipresent Floating Dock Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir Asesor de Proyectos"
        className="adba-glass-strong adba-accent-ring fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold text-white shadow-2xl transition hover:scale-[1.03]"
      >
        <span
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[#050508]"
          style={{ backgroundColor: "var(--adba-accent)" }}
        >
          {open ? <X className="h-4 w-4" /> : <Compass className="h-4 w-4" />}
        </span>
        <div className="text-left">
          <span className="block leading-none">Asesor de Proyectos</span>
          <span className="mt-0.5 block text-[10px] font-normal text-slate-400">
            Cuéntanos tu idea
          </span>
        </div>
      </button>

      {/* Expandable Assistant Drawer */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="adba-glass-strong fixed bottom-24 right-4 z-40 flex h-[540px] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl shadow-2xl sm:right-6"
          >
            {/* Header */}
            <div className="border-b border-white/10 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Compass
                    className="h-5 w-5"
                    style={{ color: "var(--adba-accent)" }}
                  />
                  <div>
                    <p className="font-display text-sm font-semibold text-white">
                      Asesor de Proyectos
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Orientación real · Sin compromiso
                    </p>
                  </div>
                </div>

                {qualification.escalationRequired ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                    <Flame className="h-3 w-3" />
                    Atención Prioritaria
                  </span>
                ) : null}
              </div>

              {/* 4 Capability Tabs */}
              <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-white/[0.04] p-1 text-[11px]">
                {[
                  { id: "chat", label: "Asesor", icon: Compass },
                  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
                  { id: "upload", label: "Archivo", icon: Upload },
                  { id: "call", label: "Llamada", icon: PhoneCall },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id as AssistantTab)}
                      className={`flex items-center justify-center gap-1 rounded-lg py-1.5 font-medium transition ${
                        active
                          ? "bg-white text-[#050508] font-semibold"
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
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-300">
                    <span className="font-semibold text-white">
                      Oferta recomendada:
                    </span>{" "}
                    {qualification.recommendedOffer}
                  </div>

                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.sender === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      {m.badge ? (
                        <span className="mb-1 text-[10px] text-slate-500">
                          {m.badge}
                        </span>
                      ) : null}
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.sender === "user"
                            ? "font-medium text-[#050508]"
                            : "border border-white/10 bg-white/[0.04] text-slate-200"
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
                </div>
              ) : null}

              {tab === "whatsapp" ? (
                <div className="space-y-4 text-xs">
                  <p className="text-slate-300">
                    Preparamos este mensaje con los detalles de lo que estuviste
                    explorando para atenderte más rápido:
                  </p>

                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Cantidad aproximada (opcional)
                    </label>
                    <input
                      type="text"
                      value={qtyHint}
                      onChange={(e) => setQtyHint(e.target.value)}
                      placeholder="Ej. 50 termos o sitio web corporativo"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-[#070910] p-3.5 text-slate-200 leading-relaxed">
                    {smartWhatsAppText}
                  </div>

                  <button
                    type="button"
                    onClick={handleLaunchWhatsApp}
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-[#050508]"
                    style={{ backgroundColor: "var(--adba-accent)" }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enviar mi idea por WhatsApp</span>
                  </button>
                </div>
              ) : null}

              {tab === "upload" ? (
                <div className="space-y-4 text-xs">
                  <p className="text-slate-300">
                    Valida al instante si tu logotipo o arte está listo para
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

              {tab === "call" ? (
                callRequested ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <CheckCircle2
                      className="h-10 w-10"
                      style={{ color: "var(--adba-accent)" }}
                    />
                    <p className="font-display mt-3 text-base font-semibold text-white">
                      ¡Llamada / cita registrada!
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Un asesor de nuestro equipo te contactará ({callSlot}).
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleCallSubmit} className="space-y-3 text-xs">
                    <p className="text-slate-300">
                      Agenda una asesoría rápida de 10 minutos con un humano del
                      equipo ADBA.
                    </p>
                    <input
                      type="text"
                      required
                      value={callName}
                      onChange={(e) => setCallName(e.target.value)}
                      placeholder="Tu nombre"
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2.5 text-white placeholder:text-slate-500"
                    />
                    <input
                      type="tel"
                      required
                      value={callPhone}
                      onChange={(e) => setCallPhone(e.target.value)}
                      placeholder="Teléfono / WhatsApp"
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2.5 text-white placeholder:text-slate-500"
                    />
                    <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <select
                        value={callSlot}
                        onChange={(e) => setCallSlot(e.target.value)}
                        className="w-full bg-transparent text-white focus:outline-none"
                      >
                        <option className="bg-[#0a0c14]" value="Hoy por la tarde">
                          Hoy por la tarde
                        </option>
                        <option className="bg-[#0a0c14]" value="Mañana por la mañana">
                          Mañana por la mañana
                        </option>
                        <option className="bg-[#0a0c14]" value="Lo antes posible">
                          Lo antes posible
                        </option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl py-3 font-semibold text-[#050508]"
                      style={{ backgroundColor: "var(--adba-accent)" }}
                    >
                      Solicitar Llamada Prioritaria
                    </button>
                  </form>
                )
              ) : null}
            </div>

            {/* Footer Chat Input */}
            {tab === "chat" ? (
              <form
                onSubmit={handleChatSubmit}
                className="flex gap-2 border-t border-white/10 p-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Pregunta sobre DTF UV, formatos, precios..."
                  className="flex-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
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
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
