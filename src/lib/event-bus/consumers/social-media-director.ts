import {
  Campaign,
  Hero,
  SocialPost,
  Story,
  Theme,
  validateCampaign,
} from "@/contracts";
import { HERO_VARIANTS } from "@/lib/experience-os/catalog-data";
import { ExperienceEventBus } from "../event-bus";

/* ============================================================
   SOCIAL MEDIA DIRECTOR — Event Bus Consumer
   Flujo:
     Experience Director (HERO_SELECTED / LIVE_EVENT_STARTED)
       -> Campaign Engine -> Visual Engine -> Copy Engine
       -> Approval Queue (1 Reel · 3 Posts · 1 Carrusel · 5 Historias)
       -> Facebook / Instagram
   ============================================================ */

const HERO_COPY_MAP: Record<
  Hero,
  {
    campaignTitle: string;
    hook: string;
    cta: string;
    assetPreview: string;
  }
> = {
  dtf_uv: {
    campaignTitle: "Campaña DTF UV · Relieve que se siente",
    hook: "Tu logotipo en relieve 3D con barniz brillante sobre termos, vidrio y metal.",
    cta: "Cotiza desde 12 piezas por WhatsApp en minutos.",
    assetPreview: "/images/hero-dtf-uv.jpg",
  },
  dtf_textil: {
    campaignTitle: "Campaña DTF Textil · Tu marca se viste",
    hook: "Playeras, gorras, mandiles y sudaderas con color vibrante y +50 lavadas reales.",
    cta: "Prueba tu logo en vivo en ADBA Diseño.",
    assetPreview: "/images/real-tee-dark.jpg",
  },
  branding: {
    campaignTitle: "Campaña Diseño Gráfico · Identidad Profesional",
    hook: "Logotipos vectoriales, Manual de Marca Pantone, tarjetas mate/brillo, volantes y diseños para redes.",
    cta: "Cotiza tu diseño gráfico por WhatsApp.",
    assetPreview: "/images/real-marca-hero.jpg",
  },
  printing: {
    campaignTitle: "Campaña Impresión Digital Konica Minolta · 33 a 120 cm",
    hook: "Prensa digital láser a todo color en tabloide 33×48 cm hasta banner extendido 33×120 cm en couché, sulfatada y adhesivo.",
    cta: "Entrega rápida en Col. Obrera, CDMX.",
    assetPreview: "/images/real-impresion-hero.jpg",
  },
  web: {
    campaignTitle: "Campaña Páginas Web en México · Servicio Estrella",
    hook: "5 Paquetes Oficiales desde $3,500 MXN + IVA con Dominio, Hosting 1er año, SSL, WhatsApp y SEO en Google CDMX.",
    cta: "Conoce nuestros 5 Paquetes Web.",
    assetPreview: "/images/real-web-hero.jpg",
  },
  promotional: {
    campaignTitle: "Campaña Promocionales · Regalos Corporativos",
    hook: "Termos de acero, tazas cerámicas/mágicas, vasos, libretas de curpiel, plumas de aluminio y USBs.",
    cta: "Cotiza tus artículos promocionales con logo.",
    assetPreview: "/images/real-promos-hero.jpg",
  },
};

export function generateSpotlightCampaign(params: {
  spotlightHero: Hero;
  theme: Theme;
  story: Story;
}): Campaign {
  const copy = HERO_COPY_MAP[params.spotlightHero];
  const now = new Date();
  const endDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const campaignId = `camp-${params.spotlightHero}-${params.theme}`;
  const heroKey =
    params.spotlightHero === "promotional" ? "dtf_uv" : params.spotlightHero;
  const heroVariant = HERO_VARIANTS[heroKey];

  // Exact ADBA Social Media Director pack: 1 Reel + 3 Posts + 1 Carrusel + 5 Historias
  const posts: SocialPost[] = [
    {
      id: `${campaignId}-reel-1`,
      campaignId,
      platform: "instagram",
      format: "reel",
      status: "draft",
      headline: `Reel Cinematográfico · ${heroVariant.smartObject.name}`,
      caption: `${copy.hook} Mira cómo luce el acabado bajo luz de estudio ADBA (${params.theme.toUpperCase()} Edition). ${copy.cta}`,
      assetIds: [`asset-reel-${params.spotlightHero}-${params.theme}`],
    },
    {
      id: `${campaignId}-post-1`,
      campaignId,
      platform: "instagram",
      format: "post",
      status: "draft",
      headline: "Post 01 · Hero Producto en Obsidiana",
      caption: `Esto no es una imprenta normal. ${copy.hook} #ADBAExperience #${params.spotlightHero.toUpperCase()}`,
      assetIds: [`asset-post1-${params.spotlightHero}-${params.theme}`],
    },
    {
      id: `${campaignId}-post-2`,
      campaignId,
      platform: "facebook",
      format: "post",
      status: "draft",
      headline: "Post 02 · Caso de Transformación (Antes / Después)",
      caption: `¿Estás construyendo un negocio? Mira cómo un mismo ADN visual eleva tus piezas físicas y digitales. ${copy.cta}`,
      assetIds: [`asset-post2-${params.spotlightHero}-${params.theme}`],
    },
    {
      id: `${campaignId}-post-3`,
      campaignId,
      platform: "facebook",
      format: "post",
      status: "draft",
      headline: "Post 03 · Ficha Técnica & Tiempos Express",
      caption: `${heroVariant.smartObject.detailsStage.technique}. Entrega: ${heroVariant.smartObject.detailsStage.turnaround}. ${copy.cta}`,
      assetIds: [`asset-post3-${params.spotlightHero}-${params.theme}`],
    },
    {
      id: `${campaignId}-carousel-1`,
      campaignId,
      platform: "instagram",
      format: "carousel",
      status: "draft",
      headline: "Carrusel 5 Slides · De la Idea al Objeto Real",
      caption: `Desliza para ver el proceso completo de ${heroVariant.smartObject.name}: diseño, calibración de color, acabado y entrega.`,
      assetIds: [
        `asset-car1-${params.spotlightHero}`,
        `asset-car2-${params.spotlightHero}`,
      ],
    },
    ...Array.from({ length: 5 }, (_, idx): SocialPost => ({
      id: `${campaignId}-story-${idx + 1}`,
      campaignId,
      platform: idx % 2 === 0 ? "instagram" : "facebook",
      format: "story",
      status: "draft",
      headline: `Historia 0${idx + 1}/05 · Secuencia Interactiva`,
      caption:
        idx === 4
          ? `Historia final con enlace directo al Configurador ADBA. ${copy.cta}`
          : `Historia ${idx + 1}: Detalle macro y detrás de cámaras en producción ${params.spotlightHero.toUpperCase()}.`,
      assetIds: [`asset-story${idx + 1}-${params.spotlightHero}-${params.theme}`],
    })),
  ];

  // Validate strictly with Zod CampaignSchema before returning
  return validateCampaign({
    id: campaignId,
    name: copy.campaignTitle,
    objective: "sales",
    spotlightHero: params.spotlightHero,
    theme: params.theme,
    story: params.story,
    genomeId: `adba_genome_${params.theme}`,
    status: "pending",
    startDate: now,
    endDate,
    assets: [
      {
        assetId: `asset-hero-${params.spotlightHero}-${params.theme}`,
        role: "hero",
        previewUrl: copy.assetPreview,
      },
      {
        assetId: `asset-reel-${params.spotlightHero}-${params.theme}`,
        role: "reel",
        previewUrl: copy.assetPreview,
      },
      {
        assetId: `asset-carousel-${params.spotlightHero}-${params.theme}`,
        role: "carousel",
        previewUrl: "/images/showcase-cafe-after.jpg",
      },
    ],
    posts,
    tags: [
      "adba-living-os",
      `theme:${params.theme}`,
      `hero:${params.spotlightHero}`,
      `story:${params.story}`,
    ],
  });
}

/**
 * Registers Social Media Director onto the Event Bus so spotlight/hero shifts
 * automatically generate a Zod-validated omnichannel social campaign without
 * direct coupling to ExperienceDirector.
 */
export function attachSocialMediaDirector(
  bus: ExperienceEventBus,
  onCampaignGenerated: (campaign: Campaign) => void
): () => void {
  let lastCampaignKey = "";

  const handleTrigger = (
    hero: Hero,
    theme: Theme,
    story: Story,
    meta: { correlationId: string; sessionId: string; visitorId: string }
  ) => {
    const key = `${hero}:${theme}`;
    if (key === lastCampaignKey) return;
    lastCampaignKey = key;

    const campaign = generateSpotlightCampaign({
      spotlightHero: hero,
      theme,
      story,
    });

    onCampaignGenerated(campaign);

    bus.publish(
      "CAMPAIGN_CREATED",
      {
        campaignId: campaign.id,
        name: campaign.name,
        objective: campaign.objective,
        hero: campaign.spotlightHero,
        theme: campaign.theme,
        totalPieces: campaign.posts.length,
      },
      {
        correlationId: meta.correlationId,
        sessionId: meta.sessionId,
        visitorId: meta.visitorId,
        source: "SocialMediaDirector",
      }
    );
  };

  const unsubHero = bus.subscribe("HERO_SELECTED", (event) => {
    const p = event.payload as {
      heroId: Hero;
      spotlightHero: Hero;
      themeId: Theme;
      storyId: Story;
    };
    handleTrigger(p.spotlightHero ?? p.heroId, p.themeId, p.storyId, {
      correlationId: event.metadata.correlationId,
      sessionId: event.metadata.sessionId,
      visitorId: event.metadata.visitorId,
    });
  });

  const unsubLive = bus.subscribe("LIVE_EVENT_STARTED", (event) => {
    const p = event.payload as {
      spotlightHero: Hero;
      activeTheme: Theme;
    };
    handleTrigger(p.spotlightHero, p.activeTheme, "entrepreneur", {
      correlationId: event.metadata.correlationId,
      sessionId: event.metadata.sessionId,
      visitorId: event.metadata.visitorId,
    });
  });

  return () => {
    unsubHero();
    unsubLive();
  };
}
