"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Sparkles,
  Users,
} from "lucide-react";
import { DemoTopBar } from "@/components/demos/DemoTopBar";

/* ============================================================
   DEMO 5: SHOPIFY / SISTEMAS A MEDIDA (Desde $14,500 + IVA)
   "ReservaPro · Casa Aura Boutique Hotel & Spa"
   Motor de Reservaciones & Cotizador Dinámico en Tiempo Real
   ============================================================ */

const SUITES = [
  {
    id: "jardin",
    name: "Suite Jardín Privado",
    rate: 2400,
    capacity: 2,
    size: "48 m²",
    desc: "Terraza interior con vegetación tropical, tina de piedra volcánica y desayuno gourmet incluido.",
  },
  {
    id: "terrace",
    name: "Master Terrace & Jacuzzi",
    rate: 3600,
    capacity: 3,
    size: "72 m²",
    desc: "Jacuzzi climatizado al aire libre, vista panorámica y acceso preferente al circuito spa.",
  },
  {
    id: "penthouse",
    name: "Penthouse Wellness Signature",
    rate: 5200,
    capacity: 4,
    size: "110 m²",
    desc: "Dos recámaras, sauna privado, concierge 24/7 y cena maridaje de bienvenida.",
  },
];

const ADDONS = [
  { id: "hidro", label: "Circuito Hidroterapia & Masaje Pareja", price: 1450 },
  { id: "cena", label: "Cena Privada 4 Tiempos en Terraza", price: 1800 },
  { id: "transfer", label: "Traslado Ejecutivo Aeropuerto (Redondo)", price: 950 },
];

export function DemoMedidaReservaPro() {
  const [suiteId, setSuiteId] = useState(SUITES[1].id);
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(2);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["hidro"]);
  const [guestName, setGuestName] = useState("");
  const [reservationCode, setReservationCode] = useState<string | null>(null);

  const suite = SUITES.find((s) => s.id === suiteId) ?? SUITES[0];

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const roomsSubtotal = suite.rate * nights;
  const addonsSubtotal = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (acc, a) => acc + a.price,
    0
  );
  const extraGuestFee = guests > 2 ? (guests - 2) * 450 * nights : 0;
  const subtotal = roomsSubtotal + addonsSubtotal + extraGuestFee;
  const iva = Math.round(subtotal * 0.16);
  const total = subtotal + iva;

  return (
    <div className="min-h-screen bg-[#0a0812] text-white">
      <DemoTopBar
        packageName="Shopify / Sistemas a Medida"
        price="Desde $14,500 MXN + IVA"
        clientName="ReservaPro · Casa Aura Boutique Spa"
        accent="#7c3aed"
      />

      <header className="border-b border-violet-400/15 bg-[#100c1c]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="text-sm font-bold tracking-[0.2em] uppercase text-white">
              CASA AURA · SPA & HOTEL
            </p>
            <p className="text-[10px] text-violet-300/80">
              Sistema de Reservaciones & Cotizador Dinámico a Medida
            </p>
          </div>
          <span className="rounded-full border border-violet-400/35 bg-violet-500/15 px-3.5 py-1 text-xs font-semibold text-violet-200">
            Motor de Tarifas en Vivo
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3.5 py-1 text-xs font-semibold text-violet-200">
            <Sparkles className="h-3.5 w-3.5" /> Plataforma a la Medida · Cálculo Dinámico
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Configura tu estancia y obtén cotización instantánea.
          </h1>
          <p className="mt-3 text-sm text-violet-100/70">
            Este ejemplo demuestra un sistema web personalizado con motor de precios
            dinámico, extras seleccionables, desglose fiscal de IVA y generación
            automática de folio de reservación.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* LEFT 7 COLS: INTERACTIVE BOOKING BUILDER */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                1. Selecciona tu Suite
              </p>
              <div className="mt-3 space-y-3">
                {SUITES.map((s) => {
                  const active = s.id === suiteId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSuiteId(s.id)}
                      className={`w-full rounded-2xl border p-5 text-left transition ${
                        active
                          ? "border-violet-400 bg-violet-500/20 shadow-lg shadow-violet-500/15"
                          : "border-white/10 bg-white/[0.03] hover:border-violet-400/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-base font-bold text-white">{s.name}</p>
                          <p className="text-[11px] text-violet-200/75">
                            {s.size} · Hasta {s.capacity} huéspedes
                          </p>
                        </div>
                        <p className="text-base font-extrabold text-violet-300">
                          ${s.rate.toLocaleString("es-MX")}
                          <span className="text-[10px] font-normal text-white/60">/noche</span>
                        </p>
                      </div>
                      <p className="mt-2 text-xs text-white/70">{s.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-violet-300">
                    <Calendar className="h-4 w-4" /> Noches
                  </span>
                  <span className="text-base font-bold text-white">{nights}</span>
                </div>
                <input
                  type="range"
                  aria-label="Número de noches"
                  min={1}
                  max={7}
                  value={nights}
                  onChange={(e) => setNights(Number(e.target.value))}
                  className="adba-slider mt-3 w-full"
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-violet-300">
                    <Users className="h-4 w-4" /> Huéspedes
                  </span>
                  <span className="text-base font-bold text-white">{guests}</span>
                </div>
                <input
                  type="range"
                  aria-label="Número de huéspedes"
                  min={1}
                  max={4}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="adba-slider mt-3 w-full"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                2. Experiencias y Extras Opcionales
              </p>
              <div className="mt-3 space-y-2.5">
                {ADDONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-xs transition ${
                        checked
                          ? "border-violet-400 bg-violet-500/20 text-white"
                          : "border-white/10 bg-white/[0.03] text-white/75"
                      }`}
                    >
                      <span className="font-semibold">{addon.label}</span>
                      <span className="font-bold text-violet-300">
                        +${addon.price.toLocaleString("es-MX")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: REAL-TIME SUMMARY + RESERVATION CONFIRMATION */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 rounded-3xl border border-violet-400/30 bg-[#130f22] p-6 shadow-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                Cotización Dinámica en Tiempo Real
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">{suite.name}</h2>
              <p className="text-xs text-white/60">
                {nights} {nights === 1 ? "noche" : "noches"} · {guests}{" "}
                {guests === 1 ? "huésped" : "huéspedes"}
              </p>

              <div className="mt-5 space-y-2 border-y border-white/10 py-4 text-xs">
                <div className="flex justify-between text-white/80">
                  <span>Estancia ({nights} noches)</span>
                  <span>${roomsSubtotal.toLocaleString("es-MX")}</span>
                </div>
                {extraGuestFee > 0 ? (
                  <div className="flex justify-between text-white/80">
                    <span>Huéspedes adicionales</span>
                    <span>${extraGuestFee.toLocaleString("es-MX")}</span>
                  </div>
                ) : null}
                {addonsSubtotal > 0 ? (
                  <div className="flex justify-between text-white/80">
                    <span>Experiencias seleccionadas ({selectedAddons.length})</span>
                    <span>${addonsSubtotal.toLocaleString("es-MX")}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-white/60">
                  <span>IVA (16%)</span>
                  <span>${iva.toLocaleString("es-MX")}</span>
                </div>
                <div className="flex justify-between pt-2 text-base font-extrabold text-white">
                  <span>Total Estimado</span>
                  <span className="text-violet-300">
                    ${total.toLocaleString("es-MX")} MXN
                  </span>
                </div>
              </div>

              {reservationCode ? (
                <div className="mt-5 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-4 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                  <p className="mt-2 text-sm font-bold text-white">
                    Reservación Demo Generada: {reservationCode}
                  </p>
                  <p className="mt-1 text-[11px] text-emerald-200">
                    Titular: {guestName || "Invitado VIP"} · Total ${total.toLocaleString("es-MX")} MXN
                  </p>
                  <button
                    type="button"
                    onClick={() => setReservationCode(null)}
                    className="mt-3 rounded-full border border-white/20 px-3.5 py-1 text-[11px] font-semibold text-white"
                  >
                    Hacer otra cotización
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setReservationCode(`AURA-${Math.floor(1000 + Math.random() * 8999)}`);
                  }}
                  className="mt-5 space-y-3"
                >
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Nombre del titular para generar folio..."
                    className="w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-violet-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-violet-500 py-3 text-xs font-bold text-white shadow-lg shadow-violet-500/25 transition hover:bg-violet-400"
                  >
                    Generar Reservación y Folio Automático
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
