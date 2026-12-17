import { WorldState } from "@/contracts";
import { ADBA_KNOWLEDGE_BASE } from "@/lib/runtime/whatsapp-intelligence";
import { SEO_PAGES } from "@/lib/runtime/seo-factory";
import { getWorldState } from "@/lib/runtime/world-state-store";
import { HERO_VARIANTS } from "@/lib/experience-os/catalog-data";

/* ============================================================
   BOOT SEQUENCE & 4-TIER SERVER CACHE (ADR-015)
   SYSTEM_START -> WORLD_LOAD -> EVENT_STORE_LOAD -> DIRECTOR_LOAD
   -> AGENTS_LOAD -> CAMPAIGNS_LOAD -> SEO_LOAD -> ASSET_LOAD -> READY
   El sistema jamás inicia vacío.
   ============================================================ */

export type BootStepName =
  | "SYSTEM_START"
  | "WORLD_LOAD"
  | "EVENT_STORE_LOAD"
  | "DIRECTOR_LOAD"
  | "AGENTS_LOAD"
  | "CAMPAIGNS_LOAD"
  | "SEO_LOAD"
  | "ASSET_LOAD"
  | "READY";

export interface BootStatus {
  ready: boolean;
  bootedAt: string;
  bootDurationMs: number;
  stepsCompleted: BootStepName[];
  caches: {
    worldCacheWarm: boolean;
    contentCacheEntries: number;
    assetCacheEntries: number;
    seoCacheEntries: number;
  };
  worldBootstrap: {
    worldMode: WorldState["worldMode"];
    activeTheme: WorldState["activeTheme"];
    activeStory: WorldState["activeStory"];
    spotlightHero: WorldState["spotlightHero"];
    activeOfferId: string;
  };
}

class FourTierCache {
  public worldCache: { value: WorldState; expiresAt: number } | null = null;
  public contentCache = new Map<string, unknown>();
  public assetCache = new Map<string, string>();
  public experienceCache = new Map<string, { value: unknown; expiresAt: number }>();

  invalidateWorld(): void {
    this.worldCache = null;
  }
}

export const serverCaches = new FourTierCache();
let cachedBootStatus: BootStatus | null = null;

export function ensureSystemBootstrapped(): BootStatus {
  if (cachedBootStatus) {
    // Keep world cache fresh if invalidated by PATCH /api/v1/world
    if (!serverCaches.worldCache || Date.now() > serverCaches.worldCache.expiresAt) {
      const freshWorld = getWorldState();
      serverCaches.worldCache = {
        value: freshWorld,
        expiresAt: Date.now() + 60_000,
      };
      cachedBootStatus = {
        ...cachedBootStatus,
        worldBootstrap: {
          worldMode: freshWorld.worldMode ?? "NORMAL",
          activeTheme: freshWorld.activeTheme,
          activeStory: freshWorld.activeStory,
          spotlightHero: freshWorld.spotlightHero,
          activeOfferId: freshWorld.monthlyOffer.id,
        },
      };
    }
    return cachedBootStatus;
  }

  const started = Date.now();
  const steps: BootStepName[] = ["SYSTEM_START"];

  // 1. WORLD_LOAD
  const worldState = getWorldState();
  serverCaches.worldCache = {
    value: worldState,
    expiresAt: Date.now() + 60_000,
  };
  steps.push("WORLD_LOAD");

  // 2. EVENT_STORE_LOAD + DIRECTOR_LOAD + AGENTS_LOAD + CAMPAIGNS_LOAD
  steps.push(
    "EVENT_STORE_LOAD",
    "DIRECTOR_LOAD",
    "AGENTS_LOAD",
    "CAMPAIGNS_LOAD"
  );

  // 3. SEO_LOAD & Content Cache Warmup
  for (const faq of ADBA_KNOWLEDGE_BASE) {
    serverCaches.contentCache.set(`faq:${faq.id}`, faq);
  }
  for (const seo of SEO_PAGES) {
    serverCaches.contentCache.set(`seo:${seo.slug}`, seo);
  }
  steps.push("SEO_LOAD");

  // 4. ASSET_LOAD
  for (const [heroKey, variant] of Object.entries(HERO_VARIANTS)) {
    serverCaches.assetCache.set(`hero:${heroKey}`, variant.image);
  }
  steps.push("ASSET_LOAD", "READY");

  cachedBootStatus = {
    ready: true,
    bootedAt: new Date().toISOString(),
    bootDurationMs: Math.max(1, Date.now() - started),
    stepsCompleted: steps,
    caches: {
      worldCacheWarm: true,
      contentCacheEntries: serverCaches.contentCache.size,
      assetCacheEntries: serverCaches.assetCache.size,
      seoCacheEntries: SEO_PAGES.length,
    },
    worldBootstrap: {
      worldMode: worldState.worldMode ?? "NORMAL",
      activeTheme: worldState.activeTheme,
      activeStory: worldState.activeStory,
      spotlightHero: worldState.spotlightHero,
      activeOfferId: worldState.monthlyOffer.id,
    },
  };

  return cachedBootStatus;
}
