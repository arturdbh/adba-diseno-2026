import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdbaAssistant } from "@/components/AdbaAssistant";
import { CityStateExperience } from "@/components/CityStateExperience";
import { ExperienceShell } from "@/components/ExperienceShell";
import { LeadFooter } from "@/components/LeadFooter";
import { NavigationBar } from "@/components/NavigationBar";
import {
  CITY_STATES,
  CITY_STATES_LIST,
  CityStateId,
} from "@/lib/city/adba-city";

export function generateStaticParams() {
  return CITY_STATES_LIST.map((st) => ({ estado: st.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ estado: string }>;
}): Promise<Metadata> {
  const { estado } = await params;
  const state = CITY_STATES[estado as CityStateId];
  if (!state) return { title: "ADBA City" };
  const canonical = `https://www.adbadiseno.com/estados/${state.id}/`;
  return {
    title: state.seoTitle,
    description: state.seoDescription,
    alternates: { canonical },
    openGraph: {
      title: state.seoTitle,
      description: state.seoDescription,
      url: canonical,
      type: "website",
      images: [
        {
          url: state.image,
          width: 1200,
          height: 675,
          alt: `${state.name} — ADBA Diseño CDMX`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: state.seoTitle,
      description: state.seoDescription,
      images: [state.image],
    },
  };
}

export default async function EstadoPage({
  params,
}: {
  params: Promise<{ estado: string }>;
}) {
  const { estado } = await params;
  const state = CITY_STATES[estado as CityStateId];
  if (!state) notFound();

  return (
    <ExperienceShell>
      <NavigationBar />
      <CityStateExperience stateId={state.id} />
      <LeadFooter />
      <AdbaAssistant />
    </ExperienceShell>
  );
}
