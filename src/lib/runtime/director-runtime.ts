import {
  ExperienceScore,
  GeneratedPrompt,
  Hero,
  LiveExperienceContext,
  MonthlyOffer,
  SceneTree,
  Story,
  Theme,
  VisitorMood,
  WorldState,
} from "@/contracts";
import { BehaviorProfile, ExperienceProfile, MemoryRecord } from "@/lib/experience-os/types";

/* ============================================================
   EXPERIENCE DIRECTOR RUNTIME
   Decision Scoring · Scene Tree · Commerce / Smart Offer
   Visitor Mood Engine · Experience Score · Prompt Builder
   ============================================================ */

export interface DecisionFactors {
  relevance: number; // 0..100
  conversion: number; // 0..100
  novelty: number; // 0..100
  diversity: number; // 0..100
  seo: number; // 0..100
}

/**
 * Exact Decision Runtime scoring formula:
 * score = relevance*0.35 + conversion*0.30 + novelty*0.20 + diversity*0.10 + seo*0.05
 */
export function computeDecisionScore(factors: DecisionFactors): number {
  return Math.round(
    factors.relevance * 0.35 +
      factors.conversion * 0.3 +
      factors.novelty * 0.2 +
      factors.diversity * 0.1 +
      factors.seo * 0.05
  );
}

/**
 * Visitor Mood Engine: classifies visitor behavior without guessing emotions.
 */
export function classifyVisitorMood(
  memory: MemoryRecord,
  behavior: BehaviorProfile,
  conversionScore: number
): { mood: VisitorMood; label: string; guidance: string } {
  if (conversionScore >= 55 || behavior.quoteActions >= 2 || behavior.whatsappClicks >= 1) {
    return {
      mood: "comprador",
      label: "Comprador",
      guidance: "Priorizar cotizador directo, descuentos por volumen y cierre por WhatsApp.",
    };
  }
  if (memory.totalSessions >= 3) {
    return {
      mood: "recurrente",
      label: "Recurrente",
      guidance: "Mostrar escenas nuevas, evitar repetición de héroes y ofrecer piezas raras.",
    };
  }
  if (memory.showcasesSeen.length >= 2) {
    return {
      mood: "comparador",
      label: "Comparador",
      guidance: "Destacar Before/After Viewer, fichas técnicas y casos con métricas de impacto.",
    };
  }
  if (memory.discoveriesUnlocked.length >= 2) {
    return {
      mood: "explorador",
      label: "Explorador",
      guidance: "Activar pistas del Discovery Engine y universos inmersivos.",
    };
  }
  return {
    mood: "curioso",
    label: "Curioso",
    guidance: "Capturar atención rápida con Smart Object y pregunta '¿Qué estás construyendo?'.",
  };
}

/**
 * Experience Score Engine: measures live quality of the active session.
 */
export function evaluateExperienceScore(
  profile: ExperienceProfile,
  memory: MemoryRecord,
  behavior: BehaviorProfile
): ExperienceScore {
  const novelty = Math.min(
    100,
    68 + (profile.dream.active ? 24 : 0) + Math.min(8, memory.heroesSeen.length * 2)
  );
  const curiosity = Math.min(
    100,
    40 + memory.discoveriesUnlocked.length * 14 + memory.showcasesSeen.length * 6
  );
  const engagement = Math.min(
    100,
    35 +
      (behavior.webInterest +
        behavior.brandingInterest +
        behavior.dtfInterest +
        behavior.printingInterest) *
        4
  );
  const immersion =
    profile.visualIntensity === "immersive"
      ? 92
      : profile.visualIntensity === "balanced"
        ? 82
        : 68;
  const visualImpact = profile.dream.active ? 98 : 88;

  return {
    immersion,
    curiosity,
    engagement,
    conversion: profile.conversionScore,
    novelty,
    visualImpact,
  };
}

/**
 * Commerce Runtime: selects the dynamic Cintillo / Monthly Offer
 * combining global WorldState offer + behavioral Smart Promotions.
 */
export function resolveActiveOffer(
  worldState: WorldState,
  behavior: BehaviorProfile
): MonthlyOffer | null {
  const baseOffer = worldState?.monthlyOffer;
  const fallbackStart = baseOffer?.startsAt ?? new Date("2026-12-01T00:00:00Z");
  const fallbackEnd = baseOffer?.endsAt ?? new Date("2026-12-31T23:59:59Z");
  const fallbackType = baseOffer?.type ?? "banner";

  // Smart behavioral override: strong Web intent
  if (behavior.webInterest >= 6) {
    return {
      id: "smart-web-domain",
      title: "Dominio GRATIS al contratar tu experiencia web",
      subtitle: "Oferta inteligente detectada por tu interés en presencia digital",
      type: fallbackType,
      active: true,
      priority: 120,
      targetHero: "web",
      minInterestScore: 6,
      ctaText: "Configurar mi Web",
      ctaTarget: "#servicios-directos",
      startsAt: fallbackStart,
      endsAt: fallbackEnd,
    };
  }

  // Smart behavioral override: strong DTF intent
  if (behavior.dtfInterest >= 7) {
    return {
      id: "smart-dtf-discount",
      title: "10% OFF en producción DTF UV y DTF Textil este mes",
      subtitle: "Aplica en pedidos desde 24 piezas con entrega express 48h",
      type: fallbackType,
      active: true,
      priority: 115,
      targetHero: "dtf_uv",
      minInterestScore: 7,
      ctaText: "Calcular con descuento",
      ctaTarget: "#servicios-directos",
      startsAt: fallbackStart,
      endsAt: fallbackEnd,
    };
  }

  return baseOffer?.active ? baseOffer : null;
}

/**
 * Scene Runtime: builds the live SceneTree & LiveExperienceContext snapshot.
 */
export function buildLiveSceneTree(
  profile: ExperienceProfile,
  sessionId: string,
  visitorId: string,
  memory: MemoryRecord,
  activeCampaignId?: string
): { context: LiveExperienceContext; sceneTree: SceneTree } {
  const theme = profile.theme as Theme;
  const hero = profile.hero as Hero;
  const story = profile.story as Story;

  const sceneTree: SceneTree = {
    hero: {
      id: `scene-hero-${hero}`,
      name: `Living Hero · ${hero.toUpperCase()}`,
      type: "hero",
      theme,
      hero,
      assets: profile.assetCacheKeys,
      components: ["LivingHero", "SmartObjectStage"],
      rarity: profile.rarityLevel,
    },
    spotlight: {
      id: `scene-byb-${story}`,
      name: `Build Your Business · ${story}`,
      type: "story",
      theme,
      hero,
      assets: [`story:${story}`],
      components: ["NarrativeChapters", "BuildYourBusiness"],
      rarity: "common",
    },
    discovery: [
      {
        id: "scene-universes",
        name: "Universe Selector & Immersive Explorer",
        type: "discovery",
        theme,
        hero,
        assets: [],
        components: ["UniverseSelector"],
        rarity: "common",
      },
      {
        id: "scene-showcase",
        name: "Showcase Engine & Hidden Gem",
        type: "portfolio",
        theme,
        hero,
        assets: [],
        components: ["ShowcaseEngine", "BeforeAfterViewer"],
        rarity: profile.dream.active ? "rare" : "common",
      },
    ],
    commerce: [
      {
        id: "scene-configurator",
        name: "Product Configurator",
        type: "commerce",
        theme,
        hero,
        assets: [],
        components: ["ProductConfigurator"],
        rarity: "common",
      },
    ],
    footer: {
      id: "scene-lead-footer",
      name: "Lead Generator Footer",
      type: "commerce",
      theme,
      hero,
      assets: [],
      components: ["LeadFooter"],
      rarity: "common",
    },
  };

  const context: LiveExperienceContext = {
    sessionId,
    visitorId,
    activeTheme: theme,
    activeStory: story,
    activeHero: hero,
    activeCampaignId,
    activeEventId: profile.activeEvent.id,
    conversionState:
      profile.conversionState.toLowerCase() as LiveExperienceContext["conversionState"],
    sceneStack: [
      sceneTree.hero.id,
      sceneTree.spotlight.id,
      ...sceneTree.discovery.map((s) => s.id),
      ...sceneTree.commerce.map((s) => s.id),
    ],
    visibleModules: [
      "SmartOfferBar",
      "LivingHero",
      "NarrativeChapters",
      "BuildYourBusiness",
      "UniverseSelector",
      "ShowcaseEngine",
      "ProductConfigurator",
      "AgentOrchestrator",
    ],
    unlockedDiscoveries: memory.discoveriesUnlocked,
    activeAgents: ["commerce", "design", "production", "web", "social"],
  };

  return { context, sceneTree };
}

/**
 * Prompt Builder Engine: builds controlled, genome-locked prompts for Asset Runtime.
 */
export function buildGenomePrompt(params: {
  requestId: string;
  hero: Hero;
  theme: Theme;
  story: Story;
  aspectRatio?: "16:9" | "1:1" | "4:5" | "9:16";
}): GeneratedPrompt {
  const lightingByTheme: Record<Theme, string> = {
    black: "cool silver studio rim lighting, obsidian glass reflections",
    creator: "electric cyan and deep violet volumetric light beams",
    industrial: "warm amber-orange precision rim light on brushed graphite",
    luxury: "champagne gold and bronze editorial studio lighting",
    neon: "high-contrast electric cyan and magenta studio glow",
  };

  return {
    id: `prompt-${params.requestId}`,
    genomeId: `adba_genome_${params.theme}`,
    themeId: params.theme,
    heroId: params.hero,
    storyId: params.story,
    promptText: `Ultra-premium dark obsidian (#050508) minimalist studio product photography for ADBA (${params.hero} tailored for ${params.story}), ${lightingByTheme[params.theme]}, crisp architectural composition, zero clutter, Apple/Linear editorial finish.`,
    negativePrompt:
      "cheap stock photo, bright white background, cluttered text, watermark, cartoon, distorted logo",
    aspectRatio: params.aspectRatio ?? "16:9",
    createdAt: new Date(),
  };
}
