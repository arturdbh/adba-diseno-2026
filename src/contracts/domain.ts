import { z } from "zod";
import {
  AgentTypeSchema,
  ConversionStateSchema,
  DeviceTypeSchema,
  DiscoveryTierSchema,
  HeroSchema,
  StorySchema,
  ThemeSchema,
  TrafficSourceSchema,
} from "./enums";

/* ============================================================
   ADBA EXPERIENCE SCHEMA v1.0 — Core Domain Contracts (Zod)
   All TypeScript types are inferred directly from Zod schemas.
   ============================================================ */

/* -------------------------- VISITOR -------------------------- */
export const VisitorSchema = z.object({
  id: z.string().uuid(),
  firstVisitAt: z.coerce.date(),
  lastVisitAt: z.coerce.date(),
  totalSessions: z.number().int().min(0),
  source: TrafficSourceSchema,
  device: DeviceTypeSchema,
});
export type Visitor = z.infer<typeof VisitorSchema>;

/* -------------------------- MEMORY --------------------------- */
export const VisitorMemorySchema = z.object({
  visitorId: z.string(),
  themesSeen: z.array(ThemeSchema),
  storiesSeen: z.array(StorySchema),
  heroesSeen: z.array(HeroSchema),
  projectsSeen: z.array(z.string()),
  discoveriesUnlocked: z.array(z.string()),
  rareEventsSeen: z.array(z.string()),
  conversionHistory: z.array(ConversionStateSchema),
  lastTheme: ThemeSchema.optional(),
  lastStory: StorySchema.optional(),
  lastHero: HeroSchema.optional(),
});
export type VisitorMemory = z.infer<typeof VisitorMemorySchema>;

/* -------------------- BEHAVIOR & CONVERSION ------------------ */
export const BehaviorProfileSchema = z.object({
  webInterest: z.number().nonnegative(),
  brandingInterest: z.number().nonnegative(),
  dtfUvInterest: z.number().nonnegative(),
  dtfTextilInterest: z.number().nonnegative(),
  printingInterest: z.number().nonnegative(),
  promotionalInterest: z.number().nonnegative(),
  primaryIntent: HeroSchema,
  engagementScore: z.number().min(0).max(100),
  conversionScore: z.number().min(0).max(100),
});
export type BehaviorProfileContract = z.infer<typeof BehaviorProfileSchema>;

export const ConversionProfileSchema = z.object({
  state: ConversionStateSchema,
  score: z.number().min(0).max(100),
  signals: z.array(z.string()),
  recommendedNextAction: z.string(),
  evaluatedAt: z.coerce.date(),
});
export type ConversionProfile = z.infer<typeof ConversionProfileSchema>;

export const ExperienceContextSchema = z.object({
  visitorId: z.string(),
  visitorType: z.enum(["new", "returning"]),
  source: TrafficSourceSchema,
  device: DeviceTypeSchema,
  hour: z.number().int().min(0).max(23),
  weekNumber: z.number().int().min(1).max(53),
  campaignId: z.string().optional(),
  locale: z.string().default("es-MX"),
});
export type ExperienceContext = z.infer<typeof ExperienceContextSchema>;

/* ----------------------- VISUAL GENOME ----------------------- */
export const VisualGenomeSchema = z.object({
  id: z.string().min(2),
  colors: z.array(z.string()).min(1),
  fonts: z.array(z.string()).min(1),
  lighting: z.enum(["studio", "soft", "neon"]),
  motionStyle: z.enum(["elegant", "cinematic", "energetic"]),
  composition: z.enum(["minimal", "editorial", "immersive"]),
  signatureElements: z.array(z.string()),
});
export type VisualGenomeContract = z.infer<typeof VisualGenomeSchema>;

/* ---------------------- THEME & STORY ------------------------ */
export const ThemeEntitySchema = z.object({
  id: ThemeSchema,
  name: z.string().min(2),
  genomeId: z.string(),
  colors: z.array(z.string()).min(1),
  backgroundStyle: z.string(),
  particleStyle: z.string(),
  activationRules: z.array(z.string()),
});
export type ThemeEntity = z.infer<typeof ThemeEntitySchema>;

export const StoryGraphNodeSchema = z.object({
  chapterNumber: z.number().int().min(1),
  title: z.string(),
  heroAffinity: HeroSchema,
  nextChapters: z.array(z.number().int()),
});

export const StoryGraphSchema = z.object({
  storyId: StorySchema,
  entryChapter: z.number().int().min(1),
  nodes: z.array(StoryGraphNodeSchema).min(1),
});
export type StoryGraph = z.infer<typeof StoryGraphSchema>;

export const StoryEntitySchema = z.object({
  id: StorySchema,
  title: z.string().min(3),
  description: z.string().min(10),
  sequence: z.array(HeroSchema).min(1),
  preferredTheme: z.array(ThemeSchema).min(1),
  graph: StoryGraphSchema.optional(),
});
export type StoryEntity = z.infer<typeof StoryEntitySchema>;

export const HeroExperienceSchema = z.object({
  id: HeroSchema,
  title: z.string(),
  headline: z.string(),
  description: z.string(),
  visualCategory: z.string(),
  priority: z.number().int().min(1).max(100),
  modules: z.array(z.string()),
});
export type HeroExperience = z.infer<typeof HeroExperienceSchema>;

/* ---------------- ASSETS & GENERATION PIPELINE --------------- */
export const AssetSchema = z
  .object({
    id: z.string(),
    category: z.string(),
    url: z.string().min(1),
    generated: z.boolean(),
    generatedAt: z.coerce.date().optional(),
    themeId: ThemeSchema,
    storyId: StorySchema.optional(),
    heroId: HeroSchema.optional(),
    tags: z.array(z.string()),
  })
  .refine((asset) => asset.tags.length <= 25, {
    message: "Too many tags (max 25)",
  });
export type Asset = z.infer<typeof AssetSchema>;

export const GeneratedPromptSchema = z.object({
  id: z.string(),
  genomeId: z.string(),
  themeId: ThemeSchema,
  heroId: HeroSchema,
  storyId: StorySchema.optional(),
  promptText: z.string().min(15),
  negativePrompt: z.string().optional(),
  aspectRatio: z.enum(["16:9", "1:1", "4:5", "9:16"]).default("16:9"),
  createdAt: z.coerce.date(),
});
export type GeneratedPrompt = z.infer<typeof GeneratedPromptSchema>;

export const AssetGenerationRequestSchema = z.object({
  requestId: z.string(),
  cacheKey: z.string(),
  themeId: ThemeSchema,
  storyId: StorySchema.optional(),
  heroId: HeroSchema,
  genomeId: z.string(),
  aspectRatio: z.enum(["16:9", "1:1", "4:5", "9:16"]).default("16:9"),
  priority: z.number().int().min(1).max(10).default(5),
  fallbackAssetUrl: z.string().optional(),
});
export type AssetGenerationRequest = z.infer<
  typeof AssetGenerationRequestSchema
>;

/* ------------------ DISCOVERY & RARE EVENTS ------------------ */
export const DiscoverySchema = z.object({
  id: z.string(),
  title: z.string().min(3),
  description: z.string().min(10),
  tier: DiscoveryTierSchema,
  unlockCondition: z.string(),
  rewardType: z.enum(["portfolio", "animation", "scene", "experience"]),
});
export type Discovery = z.infer<typeof DiscoverySchema>;

export const RareEventSchema = z.object({
  id: z.string(),
  name: z.string(),
  probability: z.number().min(0).max(1),
  active: z.boolean(),
  startAt: z.coerce.date().optional(),
  endAt: z.coerce.date().optional(),
  effects: z.array(z.string()),
});
export type RareEvent = z.infer<typeof RareEventSchema>;

export const LiveEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  spotlightHero: HeroSchema,
  activeTheme: ThemeSchema,
  specialAssets: z.array(z.string()),
});
export type LiveEventContract = z.infer<typeof LiveEventSchema>;

/* ------------------------- PORTFOLIO ------------------------- */
export const PortfolioProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: HeroSchema,
  coverAssetId: z.string(),
  galleryAssetIds: z.array(z.string()),
  featured: z.boolean(),
  discoveryWeight: z.number().min(0).max(100),
});
export type PortfolioProject = z.infer<typeof PortfolioProjectSchema>;

/* --------------------- AGENTS & MEMORY ----------------------- */
export const AgentSchema = z.object({
  id: z.string(),
  type: AgentTypeSchema,
  name: z.string(),
  description: z.string(),
  enabled: z.boolean(),
  capabilities: z.array(z.string()),
});
export type AgentContract = z.infer<typeof AgentSchema>;

export const AgentMemorySchema = z.object({
  agentType: AgentTypeSchema,
  sessionId: z.string(),
  summary: z.string(),
  detectedIntent: HeroSchema.optional(),
  extractedBudgetMxn: z.number().nonnegative().optional(),
  updatedAt: z.coerce.date(),
});
export type AgentMemory = z.infer<typeof AgentMemorySchema>;

/* --------------------- EXPERIENCE SESSION -------------------- */
export const ExperienceSessionSchema = z.object({
  id: z.string(),
  visitorId: z.string(),
  startedAt: z.coerce.date(),
  theme: ThemeSchema,
  story: StorySchema,
  hero: HeroSchema,
  conversionState: ConversionStateSchema,
  discoveries: z.array(z.string()),
  activeAgents: z.array(AgentTypeSchema),
  generatedAssets: z.array(z.string()),
  viewedProjects: z.array(z.string()),
});
export type ExperienceSession = z.infer<typeof ExperienceSessionSchema>;

/* ----------------------- EXPERIENCE ROOT --------------------- */
export const ExperienceSchema = z.object({
  session: ExperienceSessionSchema,
  visitor: VisitorSchema,
  memory: VisitorMemorySchema,
  behavior: BehaviorProfileSchema,
  genome: VisualGenomeSchema,
  theme: ThemeEntitySchema,
  story: StoryEntitySchema,
  hero: HeroExperienceSchema,
  portfolio: z.array(PortfolioProjectSchema),
  assets: z.array(AssetSchema),
  discoveries: z.array(DiscoverySchema),
  liveEvents: z.array(LiveEventSchema),
  activeAgents: z.array(AgentSchema),
});
export type Experience = z.infer<typeof ExperienceSchema>;

export function validateExperience(input: unknown): Experience {
  return ExperienceSchema.parse(input);
}
