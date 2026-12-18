"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { DemoTopBar } from "@/components/demos/DemoTopBar";

/* ============================================================
   DEMO 1: PAQUETE INICIAL / EMPRENDEDOR ($3,500 MXN + IVA)
   "Clínica Dental Sonrisa CDMX" — Landing Page de Conversión
   ============================================================ */

const TREATMENTS = [
  {
    id: "limpieza",
    name: "Limpieza Dental Ultrasónica + Diagnóstico",
    price: "$650 MXN",
    duration: "45 min",
    desc: "Eliminación de sarro con ultrasonido sin dolor, pulido con pasta profiláctica y revisión con cámara intraoral.",
  },
  {
    id: "blanqueamiento",
    name: "Blanqueamiento LED Profesional",
    price: "$1,800 MXN",
    duration: "60 min",
    desc: "Aclara hasta 5 tonos en una sola sesión clínica con gel desensibilizante de grado odontológico.",
  },
  {
    id: "ortodoncia",
    name: "Alineadores Invisibles & Brackets Estéticos",
    price: "Desde $1,200/mes",
    duration: "Valoración 30 min",
    desc: "Escaneo digital 3D para diseñar tu sonrisa con mensualidades accesibles sin intereses.",
  },
  {
    id: "resinas",
    name: "Resinas Estéticas & Diseño de Sonrisa",
    price: "$890 MXN",
    duration: "40 min",
    desc: "Restauraciones invisibles igualadas al tono exacto de tu diente con materiales alemanes.",
  },
];

const SLOTS = ["10:00 AM", "11:30 AM", "01:00 PM", "04:00 PM", "05:30 PM", "06:30 PM"];

export function DemoInicialDental() {
  const [selectedTreatment, setSelectedTreatment] = useState(TREATMENTS[0].id);
  const [selectedDay, setSelectedDay] = useState("Mañana");
  const [selectedSlot, setSelectedSlot] = useState(SLOTS[1]);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const currentTreatment =
    TREATMENTS.find((t) => t.id === selectedTreatment) ?? TREATMENTS[0];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    const folio = `SON-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmed(folio);
  };

  return (
    <div className="min-h-screen bg-[#07111b] text-white">
      <DemoTopBar
        packageName="Paquete Inicial / Emprendedor"
        price="$3,500 MXN + IVA"
        clientName="Clínica Dental Sonrisa CDMX"
        accent="#56b4e9"
      />

      {/* Demo Site Header */}
      <header className="border-b border-sky-400/15 bg-[#0a1826]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-600 font-bold text-slate-950">
              S
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                Clínica Dental Sonrisa
              </p>
              <p className="text-[11px] text-sky-300/80">Col. Del Valle · CDMX</p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-white/75 md:flex">
            <a href="#tratamientos" className="hover:text-sky-300">Tratamientos</a>
            <a href="#ventajas" className="hover:text-sky-300">Por qué nosotros</a>
            <a href="#resenas" className="hover:text-sky-300">Reseñas</a>
            <a href="#agendar" className="hover:text-sky-300">Agendar</a>
          </nav>

          <a
            href="#agendar"
            className="rounded-full bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-300"
          >
            Agendar cita
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
              <Sparkles className="h-3.5 w-3.5" /> Odontología sin dolor · Tecnología 3D
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Tu sonrisa saludable y brillante desde tu{" "}
              <span className="text-sky-400">primera visita.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Especialistas certificados en CDMX con diagnóstico digital, limpieza
              ultrasónica y blanqueamiento LED. Agenda en menos de 30 segundos y
              recibe confirmación inmediata por WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#agendar"
                className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:bg-sky-300"
              >
                <Calendar className="h-4 w-4" />
                <span>Reservar valoración ($650)</span>
              </a>
              <a
                href="#tratamientos"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Ver tratamientos y precios
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> 4.9/5 (+420 pacientes)
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Esterilización certificada
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-sky-400" /> Lun–Sáb 9:00 a 20:00
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-sky-400/20 bg-slate-900/80 p-6 shadow-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Promoción de Primera Visita
              </p>
              <p className="mt-2 text-3xl font-bold text-white">$650 MXN</p>
              <p className="mt-1 text-xs text-slate-300">
                Limpieza ultrasónica + Pulido + Radiografía diagnóstica
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Sin cargos ocultos ni filas de espera
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Factura electrónica disponible
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Estacionamiento gratuito para pacientes
                </li>
              </ul>
              <a
                href="#agendar"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3 text-xs font-bold text-white transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Apartar mi horario ahora</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Treatments */}
      <section id="tratamientos" className="border-t border-white/10 bg-[#0b1623] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            Tratamientos transparentes
          </p>
          <h2 className="mt-1 text-3xl font-bold text-white">
            Selecciona un tratamiento para agendar
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {TREATMENTS.map((item) => {
              const active = item.id === selectedTreatment;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedTreatment(item.id);
                    document.getElementById("agendar")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`rounded-2xl border p-6 text-left transition ${
                    active
                      ? "border-sky-400 bg-sky-400/15 shadow-lg shadow-sky-500/10"
                      : "border-white/10 bg-white/[0.03] hover:border-sky-400/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-white">{item.name}</h3>
                    <span className="shrink-0 rounded-full bg-sky-400/20 px-3 py-1 text-xs font-bold text-sky-300">
                      {item.price}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {item.desc}
                  </p>
                  <p className="mt-4 text-[11px] font-semibold text-sky-400">
                    Duración estimada: {item.duration} · Clic para seleccionar →
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="resenas" className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-white">Lo que dicen nuestros pacientes</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                name: "Mariana López",
                text: "Súper puntuales y cero dolor en mi limpieza. Me encantó que agendé directo desde el celular.",
              },
              {
                name: "Carlos Méndez",
                text: "Me hice blanqueamiento LED antes de mi boda y el resultado fue increíble en una sola cita.",
              },
              {
                name: "Fernanda Ruiz",
                text: "Instalaciones impecables y precios claros desde la página. 100% recomendados en CDMX.",
              },
            ].map((rev) => (
              <div
                key={rev.name}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-3.5 w-3.5 fill-amber-400" />
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  &ldquo;{rev.text}&rdquo;
                </p>
                <p className="mt-3 text-xs font-bold text-white">{rev.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Working Interactive Appointment Form */}
      <section id="agendar" className="border-t border-white/10 bg-[#0b1623] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-3xl border border-sky-400/25 bg-[#07111b] p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white">Agenda tu cita en vivo</h2>
            <p className="mt-1 text-xs text-slate-300">
              Prueba el formulario funcional incluido en el Paquete Inicial ($3,500 MXN + IVA).
            </p>

            {confirmed ? (
              <div className="mt-6 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h3 className="mt-3 text-lg font-bold text-white">
                  ¡Cita pre-confirmada! Folio {confirmed}
                </h3>
                <p className="mt-2 text-xs text-emerald-100">
                  Paciente: <strong>{patientName}</strong> · {currentTreatment.name} ·{" "}
                  <strong>{selectedDay} a las {selectedSlot}</strong>.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmed(null)}
                    className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Agendar otra cita demo
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-6 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-sky-300">
                    1. Tratamiento seleccionado
                  </label>
                  <select
                    value={selectedTreatment}
                    onChange={(e) => setSelectedTreatment(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                  >
                    {TREATMENTS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-sky-300">
                      2. Día preferido
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {["Hoy", "Mañana", "Sábado"].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setSelectedDay(d)}
                          className={`rounded-xl border py-2 text-xs font-semibold transition ${
                            selectedDay === d
                              ? "border-sky-400 bg-sky-400 text-slate-950"
                              : "border-white/15 bg-slate-900 text-white/80 hover:border-white/30"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-sky-300">
                      3. Horario disponible
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`rounded-xl border py-2 text-[11px] font-semibold transition ${
                            selectedSlot === slot
                              ? "border-sky-400 bg-sky-400 text-slate-950"
                              : "border-white/15 bg-slate-900 text-white/80 hover:border-white/30"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-sky-300">
                      Tu nombre
                    </label>
                    <input
                      type="text"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Ej. Ana García"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-sky-300">
                      WhatsApp o teléfono
                    </label>
                    <input
                      type="tel"
                      required
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="55 1234 5678"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-sky-400 py-3 text-sm font-bold text-slate-950 transition hover:bg-sky-300"
                >
                  Confirmar Cita ({selectedDay} · {selectedSlot})
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-6 px-4">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-sky-400" /> Insurgentes Sur 1240, Col. Del Valle, CDMX
          </span>
          <span className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-sky-400" /> 55 8393 8608
          </span>
          <span>Sitio Demo creado por ADBA Diseño</span>
        </div>
      </footer>
    </div>
  );
}
