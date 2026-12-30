import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { AdbaAssistant } from "@/components/AdbaAssistant";
import { ExperienceShell } from "@/components/ExperienceShell";
import { LeadFooter } from "@/components/LeadFooter";
import { NavigationBar } from "@/components/NavigationBar";
import { ParallaxHeroBanner } from "@/components/ParallaxHeroBanner";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";
import { CITY_STATES, CityStateId } from "@/lib/city/adba-city";
import {
  buildSeoJsonLd,
  getSeoPageBySlug,
  SEO_PAGES,
} from "@/lib/runtime/seo-factory";

const SLUG_TO_STATE: Record<string, CityStateId> = {
  "diseno-web-cdmx": "web",
  "impresion-digital-konica-cdmx": "impresion",
  "dtf-uv-cdmx": "uv",
  "dtf-textil-cdmx": "textil",
  "branding-cdmx": "marca",
};

export function generateStaticParams() {
  return SEO_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getSeoPageBySlug(slug);
  if (!page) return { title: "ADBA Diseño" };

  const canonical = page.canonicalUrl.endsWith("/")
    ? page.canonicalUrl
    : `${page.canonicalUrl}/`;

  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    alternates: { canonical },
    openGraph: {
      title: page.title,
      description: page.description,
      url: canonical,
      images: [page.ogImageAssetId],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [page.ogImageAssetId],
    },
  };
}

export default async function ProgrammaticSeoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getSeoPageBySlug(slug);
  if (!page) notFound();

  const stateId = SLUG_TO_STATE[page.slug] ?? "marca";
  const linkedState = CITY_STATES[stateId];
  const siblingPages = SEO_PAGES.filter((p) => p.slug !== page.slug);
  const jsonLd = buildSeoJsonLd(page);

  return (
    <ExperienceShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NavigationBar />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-4 py-2 text-xs font-medium text-white backdrop-blur-xl transition hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Inicio</span>
          </Link>

          <Link
            href={`/estados/${stateId}/`}
            className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/45 bg-[#f1f7ff]/15 px-4 py-2 text-xs font-semibold text-[#bae6fd] transition hover:bg-[#38bdf8]/25 hover:text-[#0a1019]"
          >
            <span>Ver galería y catálogo de {linkedState.name}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ParallaxHeroBanner
          compact
          image={page.ogImageAssetId}
          imageAlt={page.h1}
          badge={`Servicio en Col. Obrera, ${page.city}`}
          accentHex="#38bdf8"
          glowRgba="rgba(125,211,252, 0.42)"
          title={page.h1}
          subtitle={page.description}
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/525583938608?text=${encodeURIComponent(
                  `Hola ADBA Diseño! Quiero cotizar ${page.h1}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-bold text-[#042411] shadow-lg transition hover:brightness-110 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Cotizar por WhatsApp</span>
              </a>
              <Link
                href={`/estados/${stateId}/`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white transition hover:border-[#00e5ff] hover:bg-white/[0.12] sm:text-sm"
              >
                <span>Ver ejemplos y detalles</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          }
        />

        {/* Detailed Service Offerings & Technical Highlights (Eliminates thin content) */}
        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-white">
            Qué incluye nuestro servicio de {linkedState.name} en {page.city}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#9aa9bc]">
            {linkedState.heroSubtitle} Atendemos pedidos locales en{" "}
            <strong className="text-white">
              Col. Obrera, Algarín, Doctores, Centro Histórico, Roma, Condesa y Alcaldía Cuauhtémoc
            </strong>
            , además de envíos seguros por paquetería a toda la República Mexicana.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {linkedState.realOfferings.map((item, idx) => (
              <ParallaxCard key={item.id} distance={idx === 1 ? -14 : 16} className="h-full">
              <article
                className="apple-glass h-full rounded-2xl p-5"
              >
                <span className="font-mono-tech inline-block rounded-full border border-[#38bdf8]/40 bg-[#38bdf8]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#bae6fd]">
                  {item.highlight}
                </span>
                <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9aa9bc]">{item.summary}</p>
              </article>
              </ParallaxCard>
            ))}
          </div>

          {/* Local Workshop Trust Strip */}
          <div className="apple-glass mt-6 grid gap-4 rounded-2xl p-5 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 text-xs">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7dd3fc]" />
              <div>
                <p className="font-bold text-white">Taller propio en Col. Obrera</p>
                <p className="mt-0.5 text-[#9aa9bc]">
                  José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, 06800, CDMX.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00e5ff]" />
              <div>
                <p className="font-bold text-white">Entregas ágiles 24 horas hábiles</p>
                <p className="mt-0.5 text-[#9aa9bc]">
                  Atención directa Lun a Vie de 11:00 am a 6:30 pm · WhatsApp 55 8393 8608.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#ff6700]" />
              <div>
                <p className="font-bold text-white">Pre-prensa y facturación MXN</p>
                <p className="mt-0.5 text-[#9aa9bc]">
                  Revisamos tus archivos antes de producir; precios transparentes (+ IVA).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-white">
            Preguntas frecuentes de {linkedState.name} ({page.city})
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {page.faqs.map((faq, idx) => (
              <ParallaxCard key={faq.question} distance={idx % 2 === 0 ? 14 : -12} className="h-full">
              <div
                style={
                  {
                    "--card-glow": "rgba(125,211,252, 0.14)",
                  } as React.CSSProperties
                }
                className="apple-glass h-full rounded-2xl p-5"
              >
                <h3 className="flex items-start gap-2.5 text-sm font-semibold text-white">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7dd3fc]" />
                  <span>{faq.question}</span>
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-white/75">
                  {faq.answer}
                </p>
              </div>
              </ParallaxCard>
            ))}
          </div>
        </section>

        {/* Internal Cross-Links to Other CDMX Services */}
        <section className="mt-14 border-t border-white/10 pt-10">
          <h2 className="font-display text-xl font-semibold text-white">
            Otros servicios de ADBA Diseño en Col. Obrera, CDMX
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {siblingPages.map((sib) => (
              <Link
                key={sib.slug}
                href={`/servicios/${sib.slug}/`}
                className="apple-glass group rounded-2xl p-4"
              >
                <p className="text-xs font-bold text-white group-hover:text-[#bae6fd]">
                  {sib.title.replace(" | ADBA Diseño", "")}
                </p>
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#9aa9bc]">
                  {sib.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <LeadFooter />
      <AdbaAssistant />
    </ExperienceShell>
  );
}
