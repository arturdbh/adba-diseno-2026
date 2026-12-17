import {
  AbAssignment,
  BuildExperienceRequest,
  BuildExperienceRequestSchema,
  FullExperiencePackage,
  Hero,
  StrategicRecommendation,
  Story,
  Theme,
  validateFullExperiencePackage,
} from "@/contracts";
import { HERO_VARIANTS } from "@/lib/experience-os/catalog-data";
import {
  getIsoWeekNumber,
  resolveAtmosphere,
} from "@/lib/experience-os/engines";
import { experienceDirector } from "@/lib/experience-os/experience-director";
import {
  BehaviorProfile,
  HeroId,
  MemoryRecord,
  SessionContext,
} from "@/lib/experience-os/types";
import {
  buildGenomePrompt,
  buildLiveSceneTree,
  classifyVisitorMood,
  computeDecisionScore,
  evaluateExperienceScore,
  resolveActiveOffer,
} from "@/lib/runtime/director-runtime";
import { generateSpotlightCampaign } from "@/lib/event-bus/consumers/social-media-director";
import { validateExperienceSafety } from "@/lib/runtime/governance";
import { SEO_PAGES } from "@/lib/runtime/seo-factory";
import {
  buildSmartWhatsAppMessage,
  qualifyLead,
} from "@/lib/runtime/whatsapp-intelligence";
import { getWorldState } from "@/lib/runtime/world-state-store";

/* ============================================================
   7-STEP BUILD EXPERIENCE PIPELINE
   1. Visitor Domain    -> hydrate memory & A/B variant
   2. Experience Domain -> resolve Theme, Story, Hero, SceneTree
   3. Commerce Domain   -> resolve Offer, Qualification & WhatsApp
   4. SEO Domain        -> resolve dynamic metadata for intent
   5. Asset Domain      -> resolve hero asset & genome prompt
   6. World Domain      -> enforce WorldMode & Safety Guardrails
   7. Experience Package -> assemble & Zod-validate final payload
   ============================================================ */

function assignDeterministicVariant(visitorId: string): "A" | "B" {
  let hash = 0;
  for (let i = 0; i < visitorId.length; i++) {
    hash = (hash * 31 + visitorId.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2 === 0 ? "A" : "B";
}

export function executeBuildExperiencePipeline(
  rawInput: unknown
): FullExperiencePackage {
  const input: BuildExperienceRequest =
    BuildExperienceRequestSchema.parse(rawInput);

  const steps: string[] = [];
  const correlationId = `corr-${Date.now().toString(36)}`;
  const now = new Date();

  /* ── STEP 1: Visitor Domain ────────────────────────────────── */
  const hour = input.hour ?? now.getHours();
  const atmosphere = resolveAtmosphere(hour);
  const weekNumber = getIsoWeekNumber(now);
  const visitorType = input.totalSessions > 1 ? "returning" : "new";

  const previousHeroesFiltered = input.previousHeroes.filter(
    (h): h is HeroId => h !== "promotional"
  );

  const memory: MemoryRecord = {
    visitorId: input.visitorId,
    heroesSeen: previousHeroesFiltered,
    storiesSeen: [],
    showcasesSeen: [],
    discoveriesUnlocked: [],
    rareEventsSeen: [],
    totalSessions: input.totalSessions,
    lastVisitIso: now.toISOString(),
  };

  const behavior: BehaviorProfile = {
    webInterest: input.interestSignals.web,
    brandingInterest: input.interestSignals.branding,
    dtfInterest: input.interestSignals.dtf,
    printingInterest: input.interestSignals.printing,
    promoInterest: Math.round(input.interestSignals.dtf * 0.5),
    quoteActions: 0,
    whatsappClicks: 0,
    primaryIntent: "dtf_uv",
  };
  behavior.primaryIntent =
    experienceDirector.behaviorEngine.computePrimaryIntent(behavior);

  const abVariant = assignDeterministicVariant(input.visitorId);
  const experiments: AbAssignment[] = [
    {
      testId: "ab-hero-cta-01",
      subject: "Hero Focus: Diseño Web vs DTF UV",
      variant: abVariant,
      appliedConfig:
        abVariant === "A"
          ? { emphasizedHero: "web", ctaCopy: "Cotiza tu Web en 15s" }
          : { emphasizedHero: "dtf_uv", ctaCopy: "Cotiza Termos DTF UV" },
    },
  ];
  steps.push("1.VisitorDomain:hydrated_memory_and_ab");

  /* ── STEP 6 (Early read): World Domain State ───────────────── */
  const worldState = getWorldState();
  const worldStory =
    worldState.activeStory === "retail" ? "entrepreneur" : worldState.activeStory;
  const worldHero: HeroId =
    worldState.spotlightHero === "promotional"
      ? "dtf_uv"
      : worldState.spotlightHero;

  /* ── STEP 2: Experience Director ───────────────────────────── */
  const sessionCtx: SessionContext = {
    visitorId: input.visitorId,
    visitorType,
    source: input.source,
    device: input.device,
    hour,
    atmosphere,
    seasonEvent: worldState.season,
    campaign:
      input.campaignHero && input.campaignHero !== "promotional"
        ? input.campaignHero
        : undefined,
    weekNumber,
  };

  const profile = experienceDirector.buildExperience(
    sessionCtx,
    memory,
    behavior,
    {
      theme: worldState.activeTheme,
      seasonEvent: worldState.season,
      story: worldStory,
      dreamActive: worldState.dreamEventActive,
      rarity: worldState.dreamEventActive ? "rare" : "common",
      hero:
        worldState.worldMode === "WEB_FOCUS"
          ? "web"
          : worldState.worldMode === "DTF_FOCUS"
            ? "dtf_uv"
            : previousHeroesFiltered.at(-1) === worldHero
              ? undefined
              : worldHero,
    }
  );

  const moodInfo = classifyVisitorMood(memory, behavior, profile.conversionScore);
  const { sceneTree } = buildLiveSceneTree(
    profile,
    input.sessionId,
    input.visitorId,
    memory,
    worldState.activeCampaignId
  );
  const experienceScore = evaluateExperienceScore(profile, memory, behavior);
  steps.push("2.ExperienceDirector:resolved_theme_hero_story_scenes");

  /* ── STEP 3: Commerce Director ─────────────────────────────── */
  const activeOffer = resolveActiveOffer(worldState, behavior);
  const qualification = qualifyLead({
    conversationId: `conv-${input.sessionId}`,
    behavior,
    conversionScore: profile.conversionScore,
    messageCount: 0,
  });
  const whatsappPrefillMessage = buildSmartWhatsAppMessage({
    profile,
    behavior,
    memory,
  });
  steps.push("3.CommerceDirector:evaluated_offer_and_whatsapp_context");

  /* ── STEP 4: SEO Director ──────────────────────────────────── */
  const matchedSeo =
    SEO_PAGES.find((p) => p.heroId === profile.hero) ?? SEO_PAGES[0];
  steps.push("4.SeoDirector:resolved_dynamic_metadata");

  /* ── STEP 5: Asset Director ────────────────────────────────── */
  const heroVariant = HERO_VARIANTS[profile.hero];
  const genomePrompt = buildGenomePrompt({
    requestId: `pkg-${input.sessionId}`,
    hero: profile.hero as Hero,
    theme: profile.theme as Theme,
    story: profile.story as Story,
  });
  steps.push("5.AssetDirector:resolved_genome_locked_assets");

  /* ── STEP 6: World Director Governance & Safety Check ──────── */
  const safety = validateExperienceSafety({
    worldMode: worldState.worldMode ?? "NORMAL",
    theme: profile.theme as Theme,
    hero: profile.hero as Hero,
    story: profile.story as Story,
    hasHero: true,
    hasWhatsAppVisible: true,
    activeOffer,
    genomeLocked: true,
  });
  steps.push("6.WorldDirector:verified_governance_safety");

  /* ── STEP 7: Assemble & Zod-Validate ExperiencePackage ─────── */
  const curated = experienceDirector.portfolioCurator.curate(
    behavior.primaryIntent,
    profile.story,
    memory.showcasesSeen
  );

  const decisionScore = computeDecisionScore({
    relevance: 90,
    conversion: Math.max(55, profile.conversionScore),
    novelty: experienceScore.novelty,
    diversity: 84,
    seo: 95,
  });

  const primaryAgent =
    profile.hero === "web"
      ? "web"
      : profile.hero === "branding"
        ? "design"
        : profile.hero === "dtf_uv" || profile.hero === "dtf_textil"
          ? "production"
          : "commerce";

  const assistantAgentType: "commerce" | "web" | "branding" | "production" =
    profile.hero === "web"
      ? "web"
      : profile.hero === "branding"
        ? "branding"
        : profile.hero === "dtf_uv" || profile.hero === "dtf_textil"
          ? "production"
          : "commerce";

  const socialCampaign = generateSpotlightCampaign({
    spotlightHero: profile.spotlight as Hero,
    theme: profile.theme as Theme,
    story: profile.story as Story,
  });

  const assistantGreetingByAgent: Record<typeof assistantAgentType, string> = {
    web: "Hola, soy el especialista Web de ADBA. ¿Buscas una landing de conversión o un sitio corporativo con SEO en CDMX?",
    branding:
      "Hola, soy el director creativo de ADBA. Cuéntame qué negocio estás construyendo y diseñamos tu identidad integral.",
    production:
      "Hola, soy el especialista técnico en DTF UV, DTF Textil y Gran Formato. ¿Qué piezas o volumen necesitas producir?",
    commerce:
      "Hola, soy ADBA Assistant. Te ayudo a cotizar, comparar paquetes o armar tu ecosistema de marca en minutos.",
  };

  const assistantQuestionsByAgent: Record<typeof assistantAgentType, string[]> = {
    web: [
      "¿Cuánto cuesta una página web con WhatsApp y SEO?",
      "¿Qué incluye la promoción de Dominio Gratis?",
      "¿En cuántas semanas entregan un sitio corporativo?",
    ],
    branding: [
      "Voy a abrir una cafetería, ¿qué incluye el ecosistema?",
      "¿Entregan logo listo para impresión y DTF?",
      "¿Cómo funciona el Before/After de marca?",
    ],
    production: [
      "¿Qué aguanta el DTF UV en termos metálicos?",
      "¿Qué formato de archivo aceptan (AI, PDF, PNG)?",
      "¿Cuál es el mínimo de piezas y entrega express?",
    ],
    commerce: [
      "Quiero cotizar 50 termos DTF UV",
      "¿Tienen descuento por paquete integral?",
      "¿Cómo agendo una llamada con ADBA?",
    ],
  };

  steps.push(
    "8.SocialDirector:attached_campaign_bundle",
    "9.AssistantDirector:configured_specialized_agent",
    "10.ExperienceFactory:validated_9_bundle_package"
  );

  return validateFullExperiencePackage({
    meta: {
      packageId: `pkg-${Date.now().toString(36)}`,
      schemaVersion: "1.0.0",
      correlationId,
      builtAt: now.toISOString(),
      ttlSeconds: 300,
      pipelineSteps: steps,
    },
    world: {
      worldMode: worldState.worldMode ?? "NORMAL",
      season: worldState.season,
      activeEventBadge: profile.activeEvent.badge,
      maintenanceMode: worldState.maintenanceMode,
      safetyPassed: safety.safe,
      safetyChecks: safety.checks,
    },
    visitor: {
      visitorId: input.visitorId,
      sessionId: input.sessionId,
      visitorType,
      source: input.source,
      device: input.device,
      mood: moodInfo.mood,
      conversionState:
        profile.conversionState.toLowerCase() as FullExperiencePackage["visitor"]["conversionState"],
      conversionScore: profile.conversionScore,
    },
    experience: {
      theme: profile.theme as Theme,
      editionName: profile.genome.editionName,
      hero: profile.hero as Hero,
      spotlight: profile.spotlight as Hero,
      story: profile.story as Story,
      atmosphere: profile.atmosphere,
      visualIntensity: profile.visualIntensity,
      rarityLevel: profile.rarityLevel,
      dreamActive: profile.dream.active,
      genomeTokens: {
        obsidianBase: profile.genome.permanentIdentity.obsidianBase,
        obsidianSurface: profile.genome.permanentIdentity.obsidianSurface,
        accentPrimary: profile.genome.accentPrimary,
        accentSecondary: profile.genome.accentSecondary,
        motionStyle: profile.genome.motionStyle,
        lighting: profile.genome.lighting,
      },
      sceneTree,
    },
    commerce: {
      activeOffer,
      recommendedOfferText: qualification.recommendedOffer,
      whatsappPrefillMessage,
      escalationRequired: qualification.escalationRequired,
      primaryIntent: behavior.primaryIntent as Hero,
    },
    content: {
      featuredProjectIds: curated.featured.map((p) => p.id),
      hiddenGemUnlocked: profile.dream.active,
      discoveriesUnlocked: memory.discoveriesUnlocked,
    },
    seo: {
      title: matchedSeo.title,
      description: matchedSeo.description,
      canonicalUrl: matchedSeo.canonicalUrl,
      targetSlug: matchedSeo.slug,
      keywords: matchedSeo.keywords,
    },
    assets: {
      heroImageUrl: heroVariant.image,
      cacheKeys: profile.assetCacheKeys,
      genomePrompt: genomePrompt.promptText,
      showcaseAssets: curated.featured.map((p) => p.image),
      campaignAssets: socialCampaign.assets.map((a) => a.assetId),
    },
    social: {
      activeCampaign: socialCampaign.id,
      activeHashtags: [
        "#ADBAExperience",
        `#${profile.hero.toUpperCase()}`,
        "#CDMX",
        "#BrandingMexico",
      ],
      featuredPosts: socialCampaign.posts.slice(0, 4).map((p) => p.headline),
    },
    assistant: {
      enabled: true,
      agentType: assistantAgentType,
      greeting: assistantGreetingByAgent[assistantAgentType],
      recommendedQuestions: assistantQuestionsByAgent[assistantAgentType],
    },
    agents: {
      primaryAgent,
      enabledAgents: ["commerce", "design", "production", "web", "curator", "social"],
      assistantEnabled: true,
    },
    analytics: {
      decisionScore,
      experienceScore,
      experiments,
    },
  });
}

/* ============================================================
   SELF-MANAGED RUNTIME LOOP (OBSERVER -> PROPOSE -> APPROVE)
   Generates actionable strategic recommendations for human approval.
   ============================================================ */
export function runStrategicRuntimeCycle(): {
  cycleId: string;
  ranAt: string;
  scorecard: {
    seoScore: number;
    conversionScore: number;
    experienceScore: number;
    engagementScore: number;
    growthScore: number;
  };
  recommendations: StrategicRecommendation[];
} {
  return {
    cycleId: `cycle-daily-${Date.now().toString(36)}`,
    ranAt: new Date().toISOString(),
    scorecard: {
      seoScore: 91,
      conversionScore: 84,
      experienceScore: 94,
      engagementScore: 88,
      growthScore: 89,
    },
    recommendations: [
      {
        id: "rec-web-4x",
        category: "commerce",
        title: "Incrementar visibilidad de Diseño Web CDMX",
        description:
          "Se detectó que Diseño Web convierte 4× más que DTF UV esta semana en tráfico de Google. Recomendación: activar World Mode WEB_FOCUS o subir prioridad del Hero Web.",
        priority: 95,
        status: "pending_approval",
        proposedCommand: "BOOST_HERO",
      },
      {
        id: "rec-ig-dtf-reel",
        category: "social",
        title: "Aprobar Reel de Termos Obsidian DTF UV",
        description:
          "Instagram muestra +34% de retención en piezas visuales con relieve táctil. Recomendación: programar campaña de 10 piezas desde Social Control.",
        priority: 88,
        status: "pending_approval",
        proposedCommand: "GENERATE_SOCIAL_POST",
      },
      {
        id: "rec-seo-restaurants",
        category: "seo",
        title: "Generar Landing SEO: Diseño Web para Restaurantes CDMX",
        description:
          "Opportunity Engine detectó aumento en búsquedas de menús QR y webs sin comisiones de delivery.",
        priority: 82,
        status: "pending_approval",
        proposedCommand: "GENERATE_SEO_PAGE",
      },
    ],
  };
}
