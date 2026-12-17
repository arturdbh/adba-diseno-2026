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
import {
  GovernanceCheckResultSchema,
  WorldModeSchema,
} from "./governance";
import {
  ExperienceScoreSchema,
  MonthlyOfferSchema,
  SceneTreeSchema,
  VisitorMoodSchema,
} from "./runtime";

/* ============================================================
   CANONICAL EXPERIENCE PACKAGE CONTRACT v1.0 (Zod SSoT)
   The single boundary payload connecting Backend Bounded Contexts
   (POST /api/director/build-experience) with the Public Frontend.
   ============================================================ */

export const BuildExperienceRequestSchema = z.object({
  visitorId: z.string().min(1),
  sessionId: z.string().min(1),
  source: TrafficSourceSchema.default("direct"),
  device: DeviceTypeSchema.default("desktop"),
  hour: z.number().int().min(0).max(23).optional(),
  campaignHero: HeroSchema.optional(),
  previousHeroes: z.array(HeroSchema).default([]),
  interestSignals: z
    .object({
      web: z.number().nonnegative().default(1),
      branding: z.number().nonnegative().default(1),
      dtf: z.number().nonnegative().default(2),
      printing: z.number().nonnegative().default(1),
    })
    .default({ web: 1, branding: 1, dtf: 2, printing: 1 }),
  totalSessions: z.number().int().min(1).default(1),
});
export type BuildExperienceRequest = z.infer<typeof BuildExperienceRequestSchema>;

export const AbAssignmentSchema = z.object({
  testId: z.string(),
  subject: z.string(),
  variant: z.enum(["A", "B"]),
  appliedConfig: z.record(z.string(), z.unknown()),
});
export type AbAssignment = z.infer<typeof AbAssignmentSchema>;

export const StrategicRecommendationSchema = z.object({
  id: z.string(),
  category: z.enum(["seo", "commerce", "experience", "social"]),
  title: z.string(),
  description: z.string(),
  priority: z.number().int().min(1).max(100),
  status: z.enum(["pending_approval", "approved", "rejected", "executed"]),
  proposedCommand: z.string(),
});
export type StrategicRecommendation = z.infer<
  typeof StrategicRecommendationSchema
>;

export const FullExperiencePackageSchema = z.object({
  meta: z.object({
    packageId: z.string(),
    schemaVersion: z.literal("1.0.0"),
    correlationId: z.string(),
    builtAt: z.string(),
    ttlSeconds: z.number().int().positive(),
    pipelineSteps: z.array(z.string()),
  }),

  /* 1. World Domain */
  world: z.object({
    worldMode: WorldModeSchema,
    season: z.string(),
    activeEventBadge: z.string(),
    maintenanceMode: z.boolean(),
    safetyPassed: z.boolean(),
    safetyChecks: z.array(GovernanceCheckResultSchema),
  }),

  /* 2. Visitor Domain */
  visitor: z.object({
    visitorId: z.string(),
    sessionId: z.string(),
    visitorType: z.enum(["new", "returning"]),
    source: TrafficSourceSchema,
    device: DeviceTypeSchema,
    mood: VisitorMoodSchema,
    conversionState: ConversionStateSchema,
    conversionScore: z.number().min(0).max(100),
  }),

  /* 3. Experience & Visual Genome Domain */
  experience: z.object({
    theme: ThemeSchema,
    editionName: z.string(),
    hero: HeroSchema,
    spotlight: HeroSchema,
    story: StorySchema,
    atmosphere: z.enum(["morning", "afternoon", "night"]),
    visualIntensity: z.enum(["minimal", "balanced", "immersive"]),
    rarityLevel: DiscoveryTierSchema,
    dreamActive: z.boolean(),
    genomeTokens: z.object({
      obsidianBase: z.string(),
      obsidianSurface: z.string(),
      accentPrimary: z.string(),
      accentSecondary: z.string(),
      motionStyle: z.enum(["cinematic", "elegant", "energetic"]),
      lighting: z.enum(["soft", "studio", "neon"]),
    }),
    sceneTree: SceneTreeSchema,
  }),

  /* 4. Commerce Domain */
  commerce: z.object({
    activeOffer: MonthlyOfferSchema.nullable(),
    recommendedOfferText: z.string(),
    whatsappPrefillMessage: z.string(),
    escalationRequired: z.boolean(),
    primaryIntent: HeroSchema,
  }),

  /* 5. Content & Discovery Domain */
  content: z.object({
    featuredProjectIds: z.array(z.string()),
    hiddenGemUnlocked: z.boolean(),
    discoveriesUnlocked: z.array(z.string()),
  }),

  /* 6. SEO Domain */
  seo: z.object({
    title: z.string(),
    description: z.string(),
    canonicalUrl: z.string(),
    targetSlug: z.string(),
    keywords: z.array(z.string()),
  }),

  /* 7. Asset Domain */
  assets: z.object({
    heroImageUrl: z.string(),
    cacheKeys: z.array(z.string()),
    genomePrompt: z.string(),
    showcaseAssets: z.array(z.string()).default([]),
    campaignAssets: z.array(z.string()).default([]),
  }),

  /* 8. Social Domain */
  social: z.object({
    activeCampaign: z.string().optional(),
    activeHashtags: z.array(z.string()),
    featuredPosts: z.array(z.string()),
  }),

  /* 9. Assistant Domain */
  assistant: z.object({
    enabled: z.boolean(),
    agentType: z.enum(["commerce", "web", "branding", "production"]),
    greeting: z.string(),
    recommendedQuestions: z.array(z.string()),
  }),

  /* 10. AI & Agents Domain */
  agents: z.object({
    primaryAgent: AgentTypeSchema,
    enabledAgents: z.array(AgentTypeSchema),
    assistantEnabled: z.boolean(),
  }),

  /* 9. Analytics, Experiments & Self-Managed Loop */
  analytics: z.object({
    decisionScore: z.number().min(0).max(100),
    experienceScore: ExperienceScoreSchema,
    experiments: z.array(AbAssignmentSchema),
  }),
});

export type FullExperiencePackage = z.infer<typeof FullExperiencePackageSchema>;

export function validateFullExperiencePackage(
  input: unknown
): FullExperiencePackage {
  return FullExperiencePackageSchema.parse(input);
}
