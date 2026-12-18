"use client";

import React, { useState } from "react";
import {
  Bot,
  Coffee,
  MapPin,
  Send,
  Sparkles,
  Store,
} from "lucide-react";
import { DemoTopBar } from "@/components/demos/DemoTopBar";

/* ============================================================
   DEMO 3: PAQUETE COMPLETO / PYME PRO CON IA ($7,500 MXN + IVA)
   "Café Aurora · Tostadores CDMX" — 5 Secciones + Agente IA en Vivo
   ============================================================ */

const MENU_ITEMS = [
  { name: "Flat White Origen Chiapas", cat: "Espresso", price: 68, desc: "Doble espresso de tueste medio con leche sedosa o avena." },
  { name: "Cold Brew Naranja & Cardamomo", cat: "Cold Brew", price: 78, desc: "Infusión en frío de 18 horas con aceite esencial de naranja." },
  { name: "Croissant de Almendra Tostada", cat: "Panadería", price: 72, desc: "Hojaldre de mantequilla francesa horneado cada mañana." },
  { name: "Matcha Ceremonial Helado", cat: "Especiales", price: 85, desc: "Matcha grado ceremonial japonés con leche vegetal." },
  { name: "Bolsa Grano Chiapas 500g", cat: "Grano", price: 290, desc: "Notas de cacao, caramelo y avellana. Molido al momento." },
  { name: "Rol de Cardamomo & Vainilla", cat: "Panadería", price: 65, desc: "Receta artesanal tibia recién salida del horno." },
];

function getCafeAiAnswer(q: string): string {
  const n = q.toLowerCase();
  if (n.includes("horario") || n.includes("hora") || n.includes("abren")) {
    return "Abrimos todos los días de 7:30 AM a 9:30 PM en nuestras sucursales Roma Norte y Juárez. ¡Te esperamos!";
  }
  if (n.includes("avena") || n.includes("leche") || n.includes("vegano")) {
    return "Sí contamos con leche de avena barista, almendra y coco sin costo extra en bebidas de especialidad.";
  }
  if (n.includes("mayoreo") || n.includes("negocio") || n.includes("kilo") || n.includes("precio")) {
    return "Manejamos café de especialidad por kilo para restaurantes y oficinas desde $420 MXN/kg (mínimo 5 kg) con tueste semanal en CDMX.";
  }
  if (n.includes("ubicacion") || n.includes("donde") || n.includes("sucursal")) {
    return "Estamos en Colima 184, Roma Norte y Havre 52, Col. Juárez, CDMX. Ambas sucursales son pet-friendly con Wi-Fi de alta velocidad.";
  }
  return "En Café Aurora tostamos grano mexicano de Chiapas y Veracruz cada semana. Pregúntame sobre horarios, leches vegetales, sucursales o precios de mayoreo.";
}

export function DemoPymeCafeIa() {
  const [activeTab, setActiveTab] = useState<"inicio" | "menu" | "sucursales" | "mayoreo" | "contacto">("inicio");
  const [menuFilter, setMenuFilter] = useState("Todos");
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState([
    {
      sender: "ai",
      text: "¡Hola! Soy el Agente IA 24/7 de Café Aurora. Pregúntame sobre nuestro menú, horarios, leche de avena o precios de mayoreo.",
    },
  ]);

  const sendAiMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setChatLog((prev) => [
      ...prev,
      { sender: "user", text: clean },
      { sender: "ai", text: getCafeAiAnswer(clean) },
    ]);
    setChatInput("");
  };

  const filteredMenu =
    menuFilter === "Todos"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((m) => m.cat === menuFilter);

  return (
    <div className="min-h-screen bg-[#120d0a] text-[#fdf7f0]">
      <DemoTopBar
        packageName="Paquete Completo / Pyme Pro con IA"
        price="$7,500 MXN + IVA"
        clientName="Café Aurora · Tostadores CDMX"
        accent="#e11d74"
      />

      {/* Multi-section Nav (5 sections!) */}
      <header className="border-b border-amber-500/15 bg-[#19110d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-rose-600 text-black">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide text-white">CAFÉ AURORA</p>
              <p className="text-[10px] text-amber-300/80">Tostadores de Especialidad · CDMX</p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1.5">
            {(
              [
                ["inicio", "Inicio"],
                ["menu", "Menú"],
                ["sucursales", "Sucursales"],
                ["mayoreo", "Mayoreo"],
                ["contacto", "Agente IA"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === id
                    ? "bg-amber-400 text-black"
                    : "text-amber-100/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* LEFT 7 COLS: DYNAMIC MULTI-SECTION CONTENT */}
          <div className="lg:col-span-7">
            {activeTab === "inicio" ? (
              <div className="space-y-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" /> Tueste semanal · 5 Secciones + IA
                </span>
                <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
                  Café mexicano de especialidad tostado cada semana en CDMX.
                </h1>
                <p className="text-sm leading-relaxed text-amber-100/75">
                  Cambia entre las 5 pestañas superiores para explorar nuestro menú
                  interactivo, sucursales y mayoreo, o conversa en tiempo real con
                  nuestro Agente IA 24/7 a la derecha.
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    { k: "90+ pts", v: "Lotes Chiapas & Veracruz" },
                    { k: "2 Sucursales", v: "Roma Norte & Juárez" },
                    { k: "24/7 IA", v: "Atención automática en web" },
                  ].map((s) => (
                    <div
                      key={s.k}
                      className="rounded-2xl border border-amber-400/15 bg-white/[0.04] p-4"
                    >
                      <p className="text-lg font-bold text-amber-400">{s.k}</p>
                      <p className="mt-1 text-xs text-amber-100/70">{s.v}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("menu")}
                  className="rounded-full bg-amber-400 px-6 py-3 text-xs font-bold text-black transition hover:bg-amber-300"
                >
                  Explorar Menú de Barra y Grano →
                </button>
              </div>
            ) : null}

            {activeTab === "menu" ? (
              <div>
                <h2 className="text-2xl font-bold text-white">Menú de Barra & Tostaduría</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {["Todos", "Espresso", "Cold Brew", "Panadería", "Especiales", "Grano"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setMenuFilter(c)}
                      className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                        menuFilter === c
                          ? "bg-amber-400 text-black"
                          : "border border-white/15 bg-white/5 text-amber-100/75"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {filteredMenu.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-2xl border border-amber-400/15 bg-white/[0.04] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-white">{item.name}</p>
                        <span className="text-xs font-bold text-amber-400">
                          ${item.price}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-amber-100/65">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {activeTab === "sucursales" ? (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-white">Nuestras Sucursales CDMX</h2>
                {[
                  { name: "Sucursal Roma Norte", addr: "Colima 184, Cuauhtémoc, CDMX", hrs: "Lun–Dom 7:30 a 21:30" },
                  { name: "Sucursal Col. Juárez", addr: "Havre 52, Cuauhtémoc, CDMX", hrs: "Lun–Sáb 8:00 a 20:30" },
                ].map((s) => (
                  <div key={s.name} className="rounded-2xl border border-amber-400/20 bg-white/[0.04] p-5">
                    <p className="flex items-center gap-2 text-base font-bold text-white">
                      <MapPin className="h-4 w-4 text-amber-400" /> {s.name}
                    </p>
                    <p className="mt-1 text-xs text-amber-100/75">{s.addr}</p>
                    <p className="mt-1 text-xs text-amber-300">{s.hrs} · Pet-friendly · Wi-Fi 300 Mb</p>
                  </div>
                ))}
              </div>
            ) : null}

            {activeTab === "mayoreo" ? (
              <div className="rounded-3xl border border-amber-400/20 bg-white/[0.04] p-6">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <Store className="h-4 w-4" /> Programa B2B para Restaurantes y Oficinas
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  Grano recién tostado desde $420 MXN/kg
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-amber-100/75">
                  Incluimos calibración de molino, capacitación de baristas y
                  entregas semanales sin costo en CDMX a partir de 5 kg.
                </p>
              </div>
            ) : null}

            {activeTab === "contacto" ? (
              <div className="rounded-3xl border border-amber-400/20 bg-white/[0.04] p-6">
                <h2 className="text-2xl font-bold text-white">
                  Atención Inteligente 24/7 + WhatsApp
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-amber-100/75">
                  Usa el chat de la derecha para probar cómo el Agente IA incluido en
                  el Paquete Pyme Pro ($7,500 MXN + IVA) responde automáticamente preguntas
                  frecuentes de tus clientes las 24 horas.
                </p>
              </div>
            ) : null}
          </div>

          {/* RIGHT 5 COLS: WORKING LIVE AI CHAT AGENT */}
          <div className="lg:col-span-5">
            <div className="flex h-[480px] flex-col overflow-hidden rounded-3xl border border-rose-500/35 bg-[#1a1210] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 bg-black/50 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Agente IA · Café Aurora</p>
                    <p className="text-[10px] text-emerald-400">● En línea 24/7 (Prueba en vivo)</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {chatLog.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.sender === "user"
                          ? "bg-amber-400 font-medium text-black"
                          : "border border-white/10 bg-white/[0.06] text-amber-50"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 bg-black/40 p-3">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {["¿Horarios?", "¿Tienen leche de avena?", "Precios de mayoreo"].map(
                    (chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => sendAiMessage(chip)}
                        className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-[10px] font-medium text-amber-200 hover:bg-amber-400/20"
                      >
                        {chip}
                      </button>
                    )
                  )}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendAiMessage(chatInput);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Escribe una pregunta al Agente IA..."
                    className="flex-1 rounded-full border border-white/15 bg-black/70 px-3.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-black transition hover:bg-amber-300"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
