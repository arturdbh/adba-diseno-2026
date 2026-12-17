import { HERO_VARIANTS, LIVE_EVENTS, PORTFOLIO_ITEMS } from "./catalog-data";
import {
  BehaviorProfile,
  ConversionState,
  CuratedPortfolioResult,
  DreamVariation,
  HeroId,
  LiveEvent,
  MemoryRecord,
  PortfolioItem,
  RarityLevel,
  SeasonEventId,
  SessionContext,
  StoryId,
  ThemeId,
  TimeAtmosphere,
} from "./types";

const MEMORY_STORAGE_KEY = "adba_experience_memory_v1";
const BEHAVIOR_STORAGE_KEY = "adba_experience_behavior_v1";

/* ============================================================
   TIME ATMOSPHERE HELPER (Regla 6: Hora del día)
   ============================================================ */
export function resolveAtmosphere(hour: number): TimeAtmosphere {
  if (hour >= 6 && hour < 13) return "morning";
  if (hour >= 13 && hour < 19) return "afternoon";
  return "night";
}

export function getIsoWeekNumber(date: Date = new Date()): number {
  const target = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/* ============================================================
   MEMORY ENGINE (Recuerda experiencias, evita repetición)
   ============================================================ */
export class MemoryEngine {
  load(): MemoryRecord {
    const fallback: MemoryRecord = {
      visitorId: `adba-${Math.random().toString(36).slice(2, 10)}`,
      heroesSeen: [],
      storiesSeen: [],
      showcasesSeen: [],
      discoveriesUnlocked: [],
      rareEventsSeen: [],
      totalSessions: 1,
      lastVisitIso: new Date().toISOString(),
    };

    if (typeof window === "undefined") return fallback;

    try {
      const raw = window.localStorage.getItem(MEMORY_STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(fallback));
        return fallback;
      }
      const parsed = JSON.parse(raw) as Partial<MemoryRecord>;
      return {
        ...fallback,
        ...parsed,
        heroesSeen: Array.isArray(parsed.heroesSeen) ? parsed.heroesSeen : [],
        storiesSeen: Array.isArray(parsed.storiesSeen) ? parsed.storiesSeen : [],
        showcasesSeen: Array.isArray(parsed.showcasesSeen)
          ? parsed.showcasesSeen
          : [],
        discoveriesUnlocked: Array.isArray(parsed.discoveriesUnlocked)
          ? parsed.discoveriesUnlocked
          : [],
        rareEventsSeen: Array.isArray(parsed.rareEventsSeen)
          ? parsed.rareEventsSeen
          : [],
        totalSessions: typeof parsed.totalSessions === "number" ? parsed.totalSessions : 1,
      };
    } catch {
      return fallback;
    }
  }

  save(record: MemoryRecord): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }

  recordHeroSeen(record: MemoryRecord, hero: HeroId): MemoryRecord {
    const updated: MemoryRecord = {
      ...record,
      heroesSeen: [...record.heroesSeen.slice(-9), hero],
      lastVisitIso: new Date().toISOString(),
    };
    this.save(updated);
    return updated;
  }

  unlockDiscovery(record: MemoryRecord, discoveryId: string): MemoryRecord {
    if (record.discoveriesUnlocked.includes(discoveryId)) return record;
    const updated: MemoryRecord = {
      ...record,
      discoveriesUnlocked: [...record.discoveriesUnlocked, discoveryId],
    };
    this.save(updated);
    return updated;
  }

  recordProjectSeen(record: MemoryRecord, projectId: string): MemoryRecord {
    if (record.showcasesSeen.includes(projectId)) return record;
    const updated: MemoryRecord = {
      ...record,
      showcasesSeen: [...record.showcasesSeen.slice(-15), projectId],
    };
    this.save(updated);
    return updated;
  }
}

/* ============================================================
   BEHAVIOR ENGINE (Observa interés sin invadir)
   ============================================================ */
export class BehaviorEngine {
  load(): BehaviorProfile {
    const fallback: BehaviorProfile = {
      webInterest: 1,
      brandingInterest: 1,
      dtfInterest: 2,
      printingInterest: 1,
      promoInterest: 1,
      quoteActions: 0,
      whatsappClicks: 0,
      primaryIntent: "dtf_uv",
    };

    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(BEHAVIOR_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<BehaviorProfile>;
      const merged: BehaviorProfile = { ...fallback, ...parsed };
      merged.primaryIntent = this.computePrimaryIntent(merged);
      return merged;
    } catch {
      return fallback;
    }
  }

  save(profile: BehaviorProfile): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(BEHAVIOR_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }

  recordSignal(
    current: BehaviorProfile,
    signal:
      | { type: "interest"; hero: HeroId; weight?: number }
      | { type: "quote" }
      | { type: "whatsapp" }
  ): BehaviorProfile {
    const next = { ...current };

    if (signal.type === "quote") {
      next.quoteActions += 1;
    } else if (signal.type === "whatsapp") {
      next.whatsappClicks += 1;
    } else {
      const w = signal.weight ?? 2;
      switch (signal.hero) {
        case "web":
          next.webInterest += w;
          break;
        case "branding":
          next.brandingInterest += w;
          break;
        case "dtf_uv":
          next.dtfInterest += w;
          next.promoInterest += 1;
          break;
        case "dtf_textil":
          next.dtfInterest += w;
          break;
        case "printing":
          next.printingInterest += w;
          break;
      }
    }

    next.primaryIntent = this.computePrimaryIntent(next);
    this.save(next);
    return next;
  }

  computePrimaryIntent(profile: BehaviorProfile): HeroId {
    const entries: [HeroId, number][] = [
      ["web", profile.webInterest],
      ["branding", profile.brandingInterest],
      ["dtf_uv", profile.dtfInterest + profile.promoInterest * 0.5],
      ["dtf_textil", profile.dtfInterest * 0.85],
      ["printing", profile.printingInterest],
    ];
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }
}

/* ============================================================
   CONVERSION ENGINE (Detecta intención de compra)
   ============================================================ */
export class ConversionEngine {
  evaluate(behavior: BehaviorProfile): {
    state: ConversionState;
    score: number;
  } {
    const explorationScore =
      (behavior.webInterest +
        behavior.brandingInterest +
        behavior.dtfInterest +
        behavior.printingInterest) *
      3;
    const score = Math.min(
      100,
      Math.round(
        explorationScore +
          behavior.quoteActions * 24 +
          behavior.whatsappClicks * 45
      )
    );

    if (score >= 75) return { state: ConversionState.HOT_LEAD, score };
    if (score >= 45) return { state: ConversionState.BUYER, score };
    if (score >= 22) return { state: ConversionState.INTERESTED, score };
    return { state: ConversionState.BROWSER, score };
  }
}

/* ============================================================
   LIVE EVENT DIRECTOR (Capa 4: Temporadas y Eventos)
   ============================================================ */
export class LiveEventDirector {
  getActiveEvent(override?: SeasonEventId, date: Date = new Date()): LiveEvent {
    if (override && LIVE_EVENTS[override]) {
      return LIVE_EVENTS[override];
    }
    const month = date.getMonth() + 1;
    if (month === 12) return LIVE_EVENTS.navidad;
    if (month === 11) return LIVE_EVENTS.buen_fin;
    return LIVE_EVENTS.normal;
  }
}

/* ============================================================
   THEME ENGINE (Regla 1: Temporada 40% + Campaña + Hora)
   ============================================================ */
export class ThemeEngine {
  chooseTheme(
    context: SessionContext,
    activeEvent: LiveEvent,
    behavior: BehaviorProfile
  ): ThemeId {
    if (activeEvent.id !== "normal") {
      return activeEvent.activeTheme;
    }

    if (context.campaign === "web") return "creator";
    if (context.campaign === "dtf_uv" || context.campaign === "printing") {
      return "industrial";
    }
    if (context.campaign === "branding") return "luxury";

    if (behavior.webInterest >= behavior.dtfInterest + 4) {
      return "creator";
    }
    if (behavior.brandingInterest >= behavior.dtfInterest + 4) {
      return "luxury";
    }

    if (context.atmosphere === "night") return "black";
    if (context.atmosphere === "morning") return "creator";
    return "industrial";
  }
}

/* ============================================================
   STORY ENGINE & NARRATIVE DIRECTOR (Regla 7 & Regla 10)
   ============================================================ */
export class StoryEngine {
  chooseStory(context: SessionContext, behavior: BehaviorProfile): StoryId {
    if (behavior.brandingInterest >= 6) return "cafeteria";
    if (behavior.webInterest >= 6) return "corporate";
    if (behavior.printingInterest >= 5) return "restaurant";

    switch (context.source) {
      case "instagram":
      case "tiktok":
        return "cafeteria";
      case "facebook":
        return "restaurant";
      case "google":
        return "corporate";
      default:
        return "entrepreneur";
    }
  }
}

/* ============================================================
   HERO ENGINE (Regla 2: Jamás se repite dos veces seguidas)
   ============================================================ */
export class HeroEngine {
  private readonly heroes: HeroId[] = [
    "dtf_uv",
    "dtf_textil",
    "branding",
    "printing",
    "web",
  ];

  chooseHero(
    memory: MemoryRecord,
    behavior: BehaviorProfile,
    spotlight: HeroId,
    campaign?: HeroId
  ): HeroId {
    const lastHero = memory.heroesSeen.at(-1);
    const candidates = this.heroes.filter((h) => h !== lastHero);

    if (campaign && candidates.includes(campaign)) {
      return campaign;
    }

    // If visitor has strong behavioral pull and it wasn't lastHero, prioritize it
    const maxInterest = Math.max(
      behavior.webInterest,
      behavior.brandingInterest,
      behavior.dtfInterest,
      behavior.printingInterest
    );
    if (maxInterest >= 5 && candidates.includes(behavior.primaryIntent)) {
      return behavior.primaryIntent;
    }

    // Otherwise honor weekly spotlight if it doesn't repeat lastHero
    if (candidates.includes(spotlight)) {
      return spotlight;
    }

    // Deterministic rotation based on session count
    const idx = memory.totalSessions % candidates.length;
    return candidates[idx];
  }

  getNextHero(current: HeroId): HeroId {
    const idx = this.heroes.indexOf(current);
    return this.heroes[(idx + 1) % this.heroes.length];
  }
}

/* ============================================================
   SPOTLIGHT ENGINE (Regla 3: Rotación semanal)
   ============================================================ */
export class SpotlightEngine {
  private readonly rotation: HeroId[] = [
    "web",
    "dtf_uv",
    "dtf_textil",
    "branding",
    "printing",
  ];

  chooseSpotlight(weekNumber: number, activeEvent: LiveEvent): HeroId {
    if (activeEvent.id !== "normal") {
      return activeEvent.spotlight;
    }
    return this.rotation[weekNumber % this.rotation.length];
  }
}

/* ============================================================
   RARITY ENGINE & DREAM ENGINE (Regla 5: 95% normal / 5% raro)
   ============================================================ */
export class RarityEngine {
  chooseRarity(forceRarity?: RarityLevel): RarityLevel {
    if (forceRarity) return forceRarity;
    const roll = Math.random();
    if (roll < 0.02) return "legendary";
    if (roll < 0.07) return "rare";
    return "common";
  }
}

export class DreamEngine {
  resolveDream(rarity: RarityLevel, forceActive?: boolean): DreamVariation {
    const active = forceActive ?? rarity !== "common";
    if (!active) {
      return {
        active: false,
        codeName: "STANDARD_STUDIO",
        title: "Atmósfera de Estudio Calibrada",
        description: "Iluminación controlada dentro del ADN visual ADBA.",
        visualEffect: "prism_refraction",
      };
    }

    if (rarity === "legendary") {
      return {
        active: true,
        codeName: "DREAM_MONOLITH_00",
        title: "Escena Legendaria · Refracción Obsidiana",
        description:
          "Variación artística exclusiva (2% prob.): haces prismáticos activos y acceso abierto al Archivo Secreto Monolith 00.",
        visualEffect: "obsidian_gold_dust",
      };
    }

    return {
      active: true,
      codeName: "DREAM_AURORA_PULSE",
      title: "Variación Rara · Pulso Cromático Vivo",
      description:
        "Variación atmosférica inesperada (5% prob.): composición lumínica dinámica y pieza oculta revelada en el portafolio.",
      visualEffect: "aurora_beam",
    };
  }
}

/* ============================================================
   PORTFOLIO CURATOR (Regla 8 & Regla 9: 3 + 6 + 1 sorpresa)
   ============================================================ */
export class PortfolioCurator {
  curate(
    primaryIntent: HeroId,
    story: StoryId,
    seenIds: string[]
  ): CuratedPortfolioResult {
    const hiddenGem =
      PORTFOLIO_ITEMS.find((p) => p.isHiddenGem) ?? PORTFOLIO_ITEMS[0];
    const standard = PORTFOLIO_ITEMS.filter((p) => !p.isHiddenGem);

    // Score items: relevance to intent & story, minus visual fatigue penalty for already seen
    const scored = standard
      .map((item) => {
        let score = 0;
        if (item.heroAffinity === primaryIntent) score += 5;
        if (item.storyAffinity === story) score += 4;
        if (seenIds.includes(item.id)) score -= 3; // Regla 9: Fatiga visual
        return { item, score };
      })
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);

    return {
      featured: scored.slice(0, 3),
      supporting: scored.slice(3, 9),
      hiddenGem,
    };
  }
}

/* ============================================================
   ASSET PIPELINE (Cache-first + Genome branding)
   ============================================================ */
export class AssetPipeline {
  resolveCacheKeys(theme: ThemeId, story: StoryId, hero: HeroId): string[] {
    const heroData = HERO_VARIANTS[hero];
    return [
      `genome:${theme}`,
      `hero:${hero}:${heroData.image}`,
      `story:${story}`,
      `cache:HIT_CURATED_STUDIO`,
    ];
  }
}
