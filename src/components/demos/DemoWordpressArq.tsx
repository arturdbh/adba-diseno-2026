"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Edit3,
  Layers,
  MapPin,
  X,
} from "lucide-react";
import { DemoTopBar } from "@/components/demos/DemoTopBar";

/* ============================================================
   DEMO 2: GESTOR AUTOADMINISTRABLE WORDPRESS ($5,500 MXN + IVA)
   "Noma Arquitectura & Remodelación" — CMS Editable + Portafolio + Blog
   ============================================================ */

interface ArchProject {
  id: string;
  title: string;
  category: "Residencial" | "Comercial" | "Interiores";
  location: string;
  area: string;
  year: string;
  image: string;
  summary: string;
  highlights: string[];
}

const PROJECTS: ArchProject[] = [
  {
    id: "casa-roma",
    title: "Casa Patio Roma Norte",
    category: "Residencial",
    location: "Roma Norte, CDMX",
    area: "310 m²",
    year: "2026",
    image: "/images/real-marca-hero.jpg",
    summary:
      "Remodelación integral de casa catalogada integrando patio central con celosía metálica, concreto aparente y carpintería en encino americano.",
    highlights: ["Iluminación natural cenital", "Domótica completa", "Entrega en 6 meses"],
  },
  {
    id: "bistro-condesa",
    title: "Showroom & Café Verbena",
    category: "Comercial",
    location: "Condesa, CDMX",
    area: "185 m²",
    year: "2026",
    image: "/images/real-capital-hero.jpg",
    summary:
      "Diseño arquitectónico comercial con barra monolítica de terrazo, acústica controlada y fachada abierta hacia la terraza.",
    highlights: ["Barra en piedra natural", "Proyecto ejecutivo + obra", "Aforo 64 personas"],
  },
  {
    id: "loft-polanco",
    title: "Penthouse Studio Polanco",
    category: "Interiores",
    location: "Polanco, CDMX",
    area: "240 m²",
    year: "2025",
    image: "/images/real-web-3.jpg",
    summary:
      "Interiorismo contemporáneo minimalista con mobiliario diseñado a medida, cocina oculta y terraza privada con pérgola bioclimática.",
    highlights: ["Mobiliario a medida", "Iluminación cálida 2700K", "Llave en mano"],
  },
];

const BLOG_POSTS = [
  {
    id: "post-1",
    date: "14 Dic 2026",
    readTime: "4 min",
    title: "Cuánto cuesta remodelar un departamento en CDMX en 2026",
    excerpt:
      "Guía clara de presupuestos por metro cuadrado para acabados residenciales, permisos y tiempos reales de obra.",
    body: "Al planear una remodelación en CDMX conviene dividir tu presupuesto en tres bloques: obra gris e instalaciones (40%), acabados y carpintería (45%) y contingencias (15%). Con nuestro sistema llave en mano aseguramos precio cerrado antes de iniciar demoliciones.",
  },
  {
    id: "post-2",
    date: "02 Dic 2026",
    readTime: "3 min",
    title: "5 materiales duraderos para cafeterías y locales comerciales",
    excerpt:
      "Terrazo, acero negro, madera tratada y microcemento: cómo combinar estética editorial con tráfico diario intenso.",
    body: "Un local comercial debe verse igual de impecable al año 3 que el día de la inauguración. Elegir pisos de microcemento sellado, cubiertas de cuarzo o terrazo y luminarias LED reemplazables reduce hasta 60% el mantenimiento anual.",
  },
];

export function DemoWordpressArq() {
  const [category, setCategory] = useState<"Todos" | "Residencial" | "Comercial" | "Interiores">("Todos");
  const [activeProject, setActiveProject] = useState<ArchProject | null>(null);
  const [activePost, setActivePost] = useState<(typeof BLOG_POSTS)[number] | null>(null);

  // Interactive WordPress CMS Demo Mode (proves client can edit headlines without code!)
  const [cmsEditMode, setCmsEditMode] = useState(false);
  const [heroHeadline, setHeroHeadline] = useState(
    "Espacios atemporales diseñados para vivirse y trascender."
  );
  const [cmsSavedToast, setCmsSavedToast] = useState(false);

  const visibleProjects =
    category === "Todos"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  return (
    <div className="min-h-screen bg-[#0c0d0c] text-[#f4f3ef]">
      <DemoTopBar
        packageName="Gestor Autoadministrable WordPress"
        price="$5,500 MXN + IVA"
        clientName="Noma Arquitectura & Remodelación"
        accent="#6bb34a"
      />

      {/* Header */}
      <header className="border-b border-white/10 bg-[#111311]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-6 w-6 text-[#6bb34a]" />
            <div>
              <p className="text-sm font-bold tracking-[0.14em] uppercase text-white">
                NOMA ARQUITECTURA
              </p>
              <p className="text-[10px] text-white/55">CDMX · Obra & Interiorismo</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCmsEditMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                cmsEditMode
                  ? "border-[#6bb34a] bg-[#6bb34a] text-black"
                  : "border-[#6bb34a]/40 bg-[#6bb34a]/15 text-[#6bb34a] hover:bg-[#6bb34a]/25"
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{cmsEditMode ? "Cerrar Editor CMS" : "Probar Editor Autoadministrable"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Live WordPress Editor Simulation Bar */}
      {cmsEditMode ? (
        <div className="border-b border-[#6bb34a]/35 bg-[#152213] px-4 py-4">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[260px]">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6bb34a]">
                Simulador WordPress · Edita el título principal en vivo sin programar:
              </label>
              <input
                type="text"
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#6bb34a]/40 bg-black/70 px-3.5 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setCmsSavedToast(true);
                window.setTimeout(() => setCmsSavedToast(false), 3000);
              }}
              className="rounded-full bg-[#6bb34a] px-5 py-2.5 text-xs font-bold text-black transition hover:brightness-110"
            >
              Publicar cambio
            </button>
            {cmsSavedToast ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Actualizado al instante
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Hero */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6bb34a]/30 bg-[#6bb34a]/10 px-3.5 py-1 text-xs font-semibold text-[#6bb34a]">
            <Layers className="h-3.5 w-3.5" /> Portafolio + Blog 100% Autoadministrable
          </span>
          <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl">
            {heroHeadline}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
            Proyecto ejecutivo, remodelación residencial y arquitectura comercial en
            Ciudad de México. Sube nuevas obras, actualiza fotografías y publica
            artículos en tu blog cuando tú quieras.
          </p>
        </div>
      </section>

      {/* Filterable Portfolio */}
      <section className="border-t border-white/10 bg-[#121412] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6bb34a]">
                Obras Seleccionadas
              </p>
              <h2 className="mt-1 text-3xl font-semibold text-white">
                Portafolio filtrable por categoría
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["Todos", "Residencial", "Comercial", "Interiores"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      category === cat
                        ? "bg-[#6bb34a] text-black"
                        : "border border-white/15 bg-white/5 text-white/75 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {visibleProjects.map((proj) => (
              <div
                key={proj.id}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-[#0c0d0c] transition hover:border-[#6bb34a]/45"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={proj.image}
                    alt={proj.title}
                    width={1280}
                    height={854}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-[10px] font-semibold text-[#6bb34a] backdrop-blur-md">
                    {proj.category}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] text-white/55">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#6bb34a]" /> {proj.location}
                    </span>
                    <span>{proj.area} · {proj.year}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {proj.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">
                    {proj.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveProject(proj)}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6bb34a] hover:underline"
                  >
                    <span>Ver ficha técnica de obra</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEO Blog Section */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#6bb34a]">
            <BookOpen className="h-4 w-4" /> Blog SEO Integrado
          </div>
          <h2 className="mt-1 text-3xl font-semibold text-white">
            Artículos que atraen clientes desde Google
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {BLOG_POSTS.map((post) => (
              <article
                key={post.id}
                className="rounded-3xl border border-white/10 bg-white/[0.03] p-6"
              >
                <p className="text-[11px] text-white/50">
                  {post.date} · Lectura de {post.readTime}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-white">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  {post.excerpt}
                </p>
                <button
                  type="button"
                  onClick={() => setActivePost(post)}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6bb34a] hover:underline"
                >
                  <span>Leer artículo completo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Project Modal */}
      {activeProject ? (
        <div
          onClick={() => setActiveProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[#121412] text-white"
          >
            <div className="relative h-56">
              <img
                src={activeProject.image}
                alt={activeProject.title}
                width={1280}
                height={854}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-xs font-semibold text-[#6bb34a]">
                {activeProject.category} · {activeProject.location} · {activeProject.area}
              </p>
              <h3 className="mt-1 text-2xl font-bold">{activeProject.title}</h3>
              <p className="mt-3 text-sm text-white/75">{activeProject.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {activeProject.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-full border border-[#6bb34a]/35 bg-[#6bb34a]/10 px-3 py-1 text-xs text-[#6bb34a]"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Blog Modal */}
      {activePost ? (
        <div
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#121412] p-6 text-white"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs text-[#6bb34a]">{activePost.date}</p>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="rounded-full bg-white/10 p-1.5 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-2 text-xl font-bold">{activePost.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              {activePost.body}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
