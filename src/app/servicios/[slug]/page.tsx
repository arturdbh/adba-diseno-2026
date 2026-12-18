import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, MessageCircle } from "lucide-react";
import { AdbaAssistant } from "@/components/AdbaAssistant";
import { ExperienceShell } from "@/components/ExperienceShell";
import { LeadFooter } from "@/components/LeadFooter";
import { NavigationBar } from "@/components/NavigationBar";
import { ParallaxHeroBanner } from "@/components/ParallaxHeroBanner";
import {
  buildSeoJsonLd,
  getSeoPageBySlug,
  SEO_PAGES,
} from "@/lib/runtime/seo-factory";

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
  if (!page) return { title: "ADBA ad" };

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

  const jsonLd = buildSeoJsonLd(page);

  return (
    <ExperienceShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NavigationBar />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-4 py-2 text-xs font-medium text-white backdrop-blur-xl transition hover:bg-white/15"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Inicio</span>
        </Link>

        <ParallaxHeroBanner
          compact
          image={page.ogImageAssetId}
          imageAlt={page.h1}
          badge={`Servicio en ${page.city}`}
          accentHex="#56b4e9"
          glowRgba="rgba(86, 180, 233, 0.45)"
          title={page.h1}
          subtitle={page.description}
          actions={
            <a
              href={`https://wa.me/525583938608?text=${encodeURIComponent(
                `Hola ADBA ad! Quiero cotizar ${page.h1}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-bold text-[#042411] shadow-lg transition hover:brightness-110 sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Cotizar por WhatsApp</span>
            </a>
          }
        />

        {/* FAQ Section */}
        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-white">
            Preguntas frecuentes ({page.city})
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {page.faqs.map((faq) => (
              <div
                key={faq.question}
                style={
                  {
                    "--card-glow": "rgba(86, 180, 233, 0.35)",
                  } as React.CSSProperties
                }
                className="apple-glass rounded-2xl p-5"
              >
                <h3 className="flex items-start gap-2.5 text-sm font-semibold text-white">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#56b4e9]" />
                  <span>{faq.question}</span>
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-white/75">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <LeadFooter />
      <AdbaAssistant />
    </ExperienceShell>
  );
}
