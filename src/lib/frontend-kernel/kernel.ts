import { FullExperiencePackage, Theme, WorldMode } from "@/contracts";

/* ============================================================
   FRONTEND KERNEL — Runtime Manager, Motion Profile, Cache &
   Local Frontend Event Bus.
   Transforms ExperiencePackage -> Scenes -> Interactions.
   ============================================================ */

export type ExperienceDisplayMode =
  | "Normal"
  | "Premium"
  | "Campaign"
  | "Story"
  | "Luxury";

export type SceneSlotId =
  | "hero"
  | "mural"
  | "city_map"
  | "evolution"
  | "scanner"
  | "story"
  | "services"
  | "portfolio"
  | "commerce"
  | "faq_map";

export interface MotionProfile {
  intensity: "low" | "medium" | "high";
  easing: [number, number, number, number];
  durationSec: number;
  particleLevel: number;
  label: string;
}

export interface FrontendEvent {
  type:
    | "HERO_CHANGED"
    | "THEME_CHANGED"
    | "SCENE_LOADED"
    | "ASSET_READY"
    | "ASSISTANT_OPENED"
    | "PACKAGE_HYDRATED";
  payload: Record<string, unknown>;
  timestamp: Date;
}

export interface RuntimeState {
  experienceMode: ExperienceDisplayMode;
  loadedScenes: SceneSlotId[];
  activeTheme: Theme;
  activeHero: string;
  activeOfferId: string | null;
  motionProfile: MotionProfile;
}

/* --------------------- MOTION RUNTIME ------------------------ */
export function resolveMotionProfile(
  theme: Theme,
  worldMode: WorldMode
): MotionProfile {
  if (theme === "luxury" || worldMode === "LAUNCH_MODE") {
    return {
      intensity: "medium",
      easing: [0.16, 1, 0.3, 1],
      durationSec: 0.65,
      particleLevel: 2,
      label: "Luxury · Movimiento Elegante",
    };
  }
  if (theme === "creator" || theme === "neon") {
    return {
      intensity: "high",
      easing: [0.22, 1, 0.36, 1],
      durationSec: 0.45,
      particleLevel: 3,
      label: "Creator · Movimiento Cinematográfico",
    };
  }
  if (theme === "industrial" || worldMode === "SALES") {
    return {
      intensity: "high",
      easing: [0.25, 0.8, 0.25, 1],
      durationSec: 0.32,
      particleLevel: 1,
      label: "Industrial · Precisión Rápida",
    };
  }
  return {
    intensity: "low",
    easing: [0.22, 1, 0.36, 1],
    durationSec: 0.48,
    particleLevel: 1,
    label: "Black · Minimalismo Calibrado",
  };
}

export function resolveExperienceDisplayMode(
  worldMode: WorldMode,
  theme: Theme
): ExperienceDisplayMode {
  if (worldMode === "LAUNCH_MODE" || theme === "luxury") return "Luxury";
  if (worldMode === "SALES") return "Campaign";
  if (worldMode === "PORTFOLIO") return "Premium";
  if (worldMode === "WEB_FOCUS" || worldMode === "DTF_FOCUS") return "Story";
  return "Normal";
}

/**
 * Scene Order Policy driven by ExperienceDisplayMode & WorldMode.
 * The frontend never hardcodes order — the Assembler follows the Runtime!
 */
export function resolveSceneOrder(mode: ExperienceDisplayMode): SceneSlotId[] {
  switch (mode) {
    case "Campaign":
    case "Premium":
    case "Story":
    case "Luxury":
    default:
      // La Capital es ultra-resumida: 3 bloques visuales claros + footer compacto.
      // Todo el contenido profundo vive en sus 8 Estados (/estados/*) y 3 Plazas.
      return ["hero", "city_map", "portfolio"];
  }
}

/* --------------------- EXPERIENCE CACHE ---------------------- */
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class ExperienceCache {
  private readonly store = new Map<string, CacheEntry<unknown>>();

  set<T>(key: string, value: T, ttlSeconds = 300): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  clear(): void {
    this.store.clear();
  }
}

export const experienceCache = new ExperienceCache();

/* ------------------ LOCAL FRONTEND EVENT BUS ----------------- */
type FrontendListener = (ev: FrontendEvent) => void;

class FrontendEventBus {
  private readonly listeners = new Set<FrontendListener>();
  private readonly recent: FrontendEvent[] = [];

  emit(type: FrontendEvent["type"], payload: Record<string, unknown>): void {
    const ev: FrontendEvent = { type, payload, timestamp: new Date() };
    this.recent.unshift(ev);
    if (this.recent.length > 40) this.recent.length = 40;
    for (const fn of this.listeners) {
      fn(ev);
    }
  }

  subscribe(fn: FrontendListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getRecent(): FrontendEvent[] {
    return [...this.recent];
  }
}

export const frontendEventBus = new FrontendEventBus();

export function cacheExperiencePackage(pkg: FullExperiencePackage): void {
  experienceCache.set(
    `pkg:${pkg.visitor.visitorId}`,
    pkg,
    pkg.meta.ttlSeconds
  );
  frontendEventBus.emit("PACKAGE_HYDRATED", {
    packageId: pkg.meta.packageId,
    theme: pkg.experience.theme,
    hero: pkg.experience.hero,
  });
}
