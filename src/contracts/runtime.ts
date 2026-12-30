import { z } from "zod";
import {
  AgentTypeSchema,
  ConversionStateSchema,
  DiscoveryTierSchema,
  HeroSchema,
  StorySchema,
  ThemeSchema,
} from "./enums";

/* ============================================================
   EXPERIENCE RUNTIME, SCENES, WORLD STATE, PROMOTIONS & SEO
   "EL FRONTEND NO CONTIENE CONTENIDO — RENDERIZA DECISIONES"
   ============================================================ */

/* ------------------ LIVE EXPERIENCE CONTEXT ------------------ */
export const LiveExperienceContextSchema = z.object({
  sessionId: z.string(),
  visitorId: z.string(),
  activeTheme: ThemeSchema,
  activeStory: StorySchema,
  activeHero: HeroSchema,
  activeCampaignId: z.string().optional(),
  activeEventId: z.string().optional(),
  conversionState: ConversionStateSchema,
  sceneStack: z.array(z.string()),
  visibleModules: z.array(z.string()),
  unlockedDiscoveries: z.array(z.string()),
  activeAgents: z.array(AgentTypeSchema),
});
export type LiveExperienceContext = z.infer<typeof LiveExperienceContextSchema>;

/* ------------------------ SCENE SYSTEM ----------------------- */
export const SceneTypeSchema = z.enum([
  "hero",
  "showcase",
  "portfolio",
  "story",
  "commerce",
  "discovery",
  "campaign",
  "special",
]);
export type SceneType = z.infer<typeof SceneTypeSchema>;

export const SceneSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: SceneTypeSchema,
  theme: ThemeSchema,
  hero: HeroSchema,
  assets: z.array(z.string()),
  components: z.array(z.string()),
  rarity: DiscoveryTierSchema,
});
export type Scene = z.infer<typeof SceneSchema>;

export const SceneTreeSchema = z.object({
  hero: SceneSchema,
  spotlight: SceneSchema,
  discovery: z.array(SceneSchema),
  commerce: z.array(SceneSchema),
  footer: SceneSchema,
});
export type SceneTree = z.infer<typeof SceneTreeSchema>;

/* -------------------- STORY GRAPH (DIRECTED) ----------------- */
export const StoryNodeContractSchema = z.object({
  id: z.string(),
  title: z.string(),
  hero: HeroSchema,
  nextNodes: z.array(z.string()),
});
export type StoryNodeContract = z.infer<typeof StoryNodeContractSchema>;

export const DirectedStoryGraphSchema = z.object({
  storyId: StorySchema,
  startNode: z.string(),
  nodes: z.array(StoryNodeContractSchema).min(1),
});
export type DirectedStoryGraph = z.infer<typeof DirectedStoryGraphSchema>;

/* --------------- EXPERIENCE SCORE & DREAM EVENT -------------- */
export const ExperienceScoreSchema = z.object({
  immersion: z.number().min(0).max(100),
  curiosity: z.number().min(0).max(100),
  engagement: z.number().min(0).max(100),
  conversion: z.number().min(0).max(100),
  novelty: z.number().min(0).max(100),
  visualImpact: z.number().min(0).max(100),
});
export type ExperienceScore = z.infer<typeof ExperienceScoreSchema>;

export const DreamEventContractSchema = z.object({
  id: z.string(),
  active: z.boolean(),
  probability: z.number().min(0).max(1),
  title: z.string(),
  description: z.string(),
  sceneId: z.string(),
  generatedAssets: z.array(z.string()),
});
export type DreamEventContract = z.infer<typeof DreamEventContractSchema>;

/* ------------------ VISITOR MOOD ENGINE ---------------------- */
export const VisitorMoodSchema = z.enum([
  "explorador",
  "comparador",
  "comprador",
  "curioso",
  "recurrente",
]);
export type VisitorMood = z.infer<typeof VisitorMoodSchema>;

/* ------------ MONTHLY OFFERS / CINTILLO / SMART PROMOS ------- */
export const PromotionTypeSchema = z.enum([
  "banner",
  "bug",
  "card",
  "modal",
  "toast",
  "hero",
  "floating",
]);
export type PromotionType = z.infer<typeof PromotionTypeSchema>;

export const MonthlyOfferSchema = z.object({
  id: z.string(),
  title: z.string().min(3),
  subtitle: z.string().optional(),
  type: PromotionTypeSchema,
  position: z.enum(["top", "hero_inline", "floating_bottom"]).optional(),
  accent: z.enum(["spectrum", "gold", "cyan", "magenta", "emerald", "custom"]).optional(),
  customBgColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  customButtonColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  active: z.boolean(),
  priority: z.number().int().default(100),
  targetHero: HeroSchema.optional(),
  minInterestScore: z.number().int().min(0).default(0),
  ctaText: z.string(),
  ctaTarget: z.string(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
});
export type MonthlyOffer = z.infer<typeof MonthlyOfferSchema>;

/* ------------------- GLOBAL WORLD STATE ---------------------- */
export const WorldStateSchema = z.object({
  id: z.literal(1).default(1),
  worldMode: z
    .enum([
      "NORMAL",
      "SALES",
      "PORTFOLIO",
      "WEB_FOCUS",
      "DTF_FOCUS",
      "LAUNCH_MODE",
    ])
    .default("NORMAL"),
  activeTheme: ThemeSchema,
  activeStory: StorySchema,
  spotlightHero: HeroSchema,
  season: z.enum([
    "normal",
    "buen_fin",
    "navidad",
    "aniversario",
    "lanzamiento_web",
  ]),
  activeCampaignId: z.string().optional(),
  featuredProjectId: z.string().optional(),
  monthlyOffer: MonthlyOfferSchema,
  dreamEventActive: z.boolean().default(false),
  maintenanceMode: z.boolean().default(false),
  updatedAt: z.coerce.date(),
});
export type WorldState = z.infer<typeof WorldStateSchema>;

/* ---------------------- SEO PAGE FACTORY --------------------- */
export const SeoPageSchema = z.object({
  id: z.string(),
  slug: z.string().min(2),
  title: z.string().min(5),
  description: z.string().min(10),
  h1: z.string().min(5),
  city: z.string().default("CDMX"),
  keywords: z.array(z.string()).min(1),
  canonicalUrl: z.string(),
  ogImageAssetId: z.string(),
  storyId: StorySchema,
  heroId: HeroSchema,
  faqs: z.array(
    z.object({
      question: z.string(),
      answer: z.string(),
    })
  ),
  generated: z.boolean(),
});
export type SeoPage = z.infer<typeof SeoPageSchema>;

/* ---------------- EVENT SOURCING CONTRACTS ------------------- */
export const AggregateTypeSchema = z.enum([
  "visitor",
  "experience",
  "campaign",
  "agent",
  "story",
  "theme",
  "asset",
  "discovery",
  "world",
]);
export type AggregateType = z.infer<typeof AggregateTypeSchema>;

export const BaseEventSchema = z.object({
  eventId: z.string().uuid(),
  aggregateId: z.string(),
  aggregateType: AggregateTypeSchema,
  eventType: z.string(),
  version: z.number().int().min(1),
  timestamp: z.coerce.date(),
  payload: z.record(z.string(), z.unknown()),
  metadata: z.record(z.string(), z.unknown()),
});
export type BaseEvent = z.infer<typeof BaseEventSchema>;

export const EventStreamSchema = z.object({
  streamId: z.string(),
  aggregateId: z.string(),
  aggregateType: AggregateTypeSchema,
  currentVersion: z.number().int().min(0),
});
export type EventStream = z.infer<typeof EventStreamSchema>;

export const SnapshotSchema = z.object({
  aggregateId: z.string(),
  version: z.number().int().min(1),
  createdAt: z.coerce.date(),
  state: z.record(z.string(), z.unknown()),
});
export type Snapshot = z.infer<typeof SnapshotSchema>;

export const ProjectionSchema = z.object({
  projectionId: z.string(),
  name: z.string(),
  updatedAt: z.coerce.date(),
  version: z.number().int().min(0),
});
export type ProjectionMeta = z.infer<typeof ProjectionSchema>;
