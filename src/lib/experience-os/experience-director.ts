import {
  AssetPipeline,
  BehaviorEngine,
  ConversionEngine,
  DreamEngine,
  HeroEngine,
  LiveEventDirector,
  MemoryEngine,
  PortfolioCurator,
  RarityEngine,
  SpotlightEngine,
  StoryEngine,
  ThemeEngine,
} from "./engines";
import {
  AgentType,
  BehaviorProfile,
  ConversionState,
  ExperienceProfile,
  HeroId,
  MemoryRecord,
  RarityLevel,
  SeasonEventId,
  SessionContext,
  StoryId,
  ThemeId,
} from "./types";
import { VisualGenomeEngine } from "./visual-genome";

export interface DirectorOverrides {
  theme?: ThemeId;
  hero?: HeroId;
  story?: StoryId;
  seasonEvent?: SeasonEventId;
  rarity?: RarityLevel;
  dreamActive?: boolean;
}

/* ============================================================
   EXPERIENCE DIRECTOR — Core Orchestrator
   EXPERIENCIA = Temporada(40%) + Comportamiento(25%) + Campaña(15%)
                 + Hora(10%) + Rareza(5%) + Rotación(5%)
   ============================================================ */
export class ExperienceDirector {
  public readonly memoryEngine = new MemoryEngine();
  public readonly behaviorEngine = new BehaviorEngine();
  public readonly conversionEngine = new ConversionEngine();
  public readonly liveEventDirector = new LiveEventDirector();
  public readonly themeEngine = new ThemeEngine();
  public readonly storyEngine = new StoryEngine();
  public readonly heroEngine = new HeroEngine();
  public readonly spotlightEngine = new SpotlightEngine();
  public readonly rarityEngine = new RarityEngine();
  public readonly dreamEngine = new DreamEngine();
  public readonly visualGenomeEngine = new VisualGenomeEngine();
  public readonly portfolioCurator = new PortfolioCurator();
  public readonly assetPipeline = new AssetPipeline();

  buildExperience(
    context: SessionContext,
    memory: MemoryRecord,
    behavior: BehaviorProfile,
    overrides?: DirectorOverrides
  ): ExperienceProfile {
    const activeEvent = this.liveEventDirector.getActiveEvent(
      overrides?.seasonEvent ?? context.seasonEvent
    );

    const spotlight = this.spotlightEngine.chooseSpotlight(
      context.weekNumber,
      activeEvent
    );

    const theme =
      overrides?.theme ??
      this.themeEngine.chooseTheme(context, activeEvent, behavior);

    const story =
      overrides?.story ?? this.storyEngine.chooseStory(context, behavior);

    const hero =
      overrides?.hero ??
      this.heroEngine.chooseHero(memory, behavior, spotlight, context.campaign);

    const rarityLevel = this.rarityEngine.chooseRarity(overrides?.rarity);
    const dream = this.dreamEngine.resolveDream(
      rarityLevel,
      overrides?.dreamActive
    );

    const genome = this.visualGenomeEngine.resolveGenome(
      theme,
      context.atmosphere
    );

    const { state: conversionState, score: conversionScore } =
      this.conversionEngine.evaluate(behavior);

    const visualIntensity =
      context.device === "mobile"
        ? "balanced"
        : context.visitorType === "returning" || dream.active
          ? "immersive"
          : "balanced";

    const recommendedAgents = this.resolveRecommendedAgents(
      behavior,
      conversionState
    );

    const assetCacheKeys = this.assetPipeline.resolveCacheKeys(
      theme,
      story,
      hero
    );

    return {
      id: `${theme}_${hero}_${story}_${rarityLevel}`,
      theme,
      genome,
      story,
      hero,
      spotlight,
      rarityLevel,
      visualIntensity,
      atmosphere: context.atmosphere,
      activeEvent,
      dream,
      conversionState,
      conversionScore,
      recommendedAgents,
      weights: {
        season: 40,
        behavior: 25,
        campaign: 15,
        hour: 10,
        rarity: 5,
        rotation: 5,
      },
      coherenceNote:
        "No es exactamente igual a la última vez… pero sigue siendo inequívocamente ADBA.",
      assetCacheKeys,
    };
  }

  private resolveRecommendedAgents(
    behavior: BehaviorProfile,
    conversion: ConversionState
  ): AgentType[] {
    const agents: AgentType[] = [];

    if (
      conversion === ConversionState.BUYER ||
      conversion === ConversionState.HOT_LEAD
    ) {
      agents.push(AgentType.COMMERCE);
    }

    switch (behavior.primaryIntent) {
      case "web":
        agents.push(AgentType.WEB);
        break;
      case "branding":
        agents.push(AgentType.CREATIVE);
        break;
      case "dtf_uv":
      case "dtf_textil":
      case "printing":
        agents.push(AgentType.TECHNICAL);
        break;
    }

    if (!agents.includes(AgentType.COMMERCE)) {
      agents.push(AgentType.COMMERCE);
    }

    return agents;
  }
}

export const experienceDirector = new ExperienceDirector();
