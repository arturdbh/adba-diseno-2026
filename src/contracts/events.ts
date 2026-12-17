import { z } from "zod";
import {
  AgentTypeSchema,
  CampaignObjectiveSchema,
  ConversionStateSchema,
  DiscoveryTierSchema,
  HeroSchema,
  SocialPlatformSchema,
  StorySchema,
  ThemeSchema,
} from "./enums";

/* ============================================================
   ADBA EVENT BUS SCHEMA v1.0 (Zod Single Source of Truth)
   Regla: Nada llama directamente a otro motor.
   Todo publica y consume eventos validados.
   ============================================================ */

export const EventTypeSchema = z.enum([
  /* Visitor */
  "VISITOR_ENTERED",
  "VISITOR_EXITED",

  /* Experience */
  "EXPERIENCE_CREATED",
  "EXPERIENCE_REFRESHED",

  /* Theme */
  "THEME_SELECTED",
  "THEME_CHANGED",

  /* Story */
  "STORY_SELECTED",
  "STORY_COMPLETED",

  /* Hero */
  "HERO_SELECTED",
  "HERO_REVEALED",

  /* Assets */
  "ASSET_REQUESTED",
  "ASSET_GENERATED",
  "ASSET_CACHED",

  /* Discovery */
  "DISCOVERY_UNLOCKED",

  /* Portfolio */
  "PROJECT_VIEWED",

  /* Behavior */
  "INTERACTION_TRACKED",
  "BEHAVIOR_UPDATED",

  /* Conversion */
  "CONVERSION_UPDATED",
  "LEAD_GENERATED",

  /* Agents */
  "AGENT_ACTIVATED",
  "AGENT_COMPLETED",

  /* Campaigns */
  "CAMPAIGN_CREATED",
  "CAMPAIGN_SCHEDULED",
  "CAMPAIGN_PUBLISHED",

  /* Live Events */
  "LIVE_EVENT_STARTED",
  "LIVE_EVENT_ENDED",
]);

export type EventType = z.infer<typeof EventTypeSchema>;

export const EventMetadataSchema = z.object({
  eventId: z.string().uuid(),
  timestamp: z.coerce.date(),
  correlationId: z.string().min(1),
  sessionId: z.string().min(1),
  visitorId: z.string().min(1),
  source: z.string().min(1),
});
export type EventMetadata = z.infer<typeof EventMetadataSchema>;

/* -------------------- TYPED EVENT PAYLOADS ------------------- */
export const VisitorEnteredPayloadSchema = z.object({
  visitorType: z.enum(["new", "returning"]),
  trafficSource: z.string(),
  device: z.enum(["mobile", "tablet", "desktop"]),
  sessionCount: z.number().int().min(1),
});

export const ThemeSelectedPayloadSchema = z.object({
  themeId: ThemeSchema,
  editionName: z.string(),
  reason: z.string(),
});

export const StorySelectedPayloadSchema = z.object({
  storyId: StorySchema,
  reason: z.string(),
});

export const HeroSelectedPayloadSchema = z.object({
  heroId: HeroSchema,
  spotlightHero: HeroSchema,
  themeId: ThemeSchema,
  storyId: StorySchema,
  isSpotlightMatch: z.boolean(),
});

export const AssetRequestedPayloadSchema = z.object({
  themeId: ThemeSchema,
  storyId: StorySchema,
  heroId: HeroSchema,
  priority: z.number().int().min(1).max(10),
});

export const DiscoveryUnlockedPayloadSchema = z.object({
  discoveryId: z.string(),
  label: z.string().optional(),
  tier: DiscoveryTierSchema,
});

export const ProjectViewedPayloadSchema = z.object({
  projectId: z.string(),
  category: z.string().optional(),
});

export const ConversionUpdatedPayloadSchema = z.object({
  previousState: ConversionStateSchema.optional(),
  conversionState: ConversionStateSchema,
  conversionScore: z.number().min(0).max(100),
});

export const LeadGeneratedPayloadSchema = z.object({
  leadScore: z.number(),
  conversionState: ConversionStateSchema,
  trigger: z.string(),
});

export const AgentActivatedPayloadSchema = z.object({
  agentType: AgentTypeSchema,
  promptPreview: z.string().optional(),
});

export const CampaignCreatedPayloadSchema = z.object({
  campaignId: z.string(),
  name: z.string(),
  objective: CampaignObjectiveSchema,
  hero: HeroSchema,
  theme: ThemeSchema,
  totalPieces: z.number().int().min(1),
});

export const CampaignScheduledPayloadSchema = z.object({
  campaignId: z.string(),
  postId: z.string(),
  platform: SocialPlatformSchema,
  scheduledAt: z.coerce.date(),
});

export const CampaignPublishedPayloadSchema = z.object({
  campaignId: z.string(),
  postId: z.string().optional(),
  platform: SocialPlatformSchema,
  publishedAt: z.coerce.date(),
});

export const LiveEventStartedPayloadSchema = z.object({
  liveEventId: z.string(),
  title: z.string(),
  spotlightHero: HeroSchema,
  activeTheme: ThemeSchema,
});

/* Map of strict payload validators by EventType */
export const EVENT_PAYLOAD_SCHEMAS: Partial<
  Record<EventType, z.ZodTypeAny>
> = {
  VISITOR_ENTERED: VisitorEnteredPayloadSchema,
  THEME_SELECTED: ThemeSelectedPayloadSchema,
  THEME_CHANGED: ThemeSelectedPayloadSchema,
  STORY_SELECTED: StorySelectedPayloadSchema,
  HERO_SELECTED: HeroSelectedPayloadSchema,
  ASSET_REQUESTED: AssetRequestedPayloadSchema,
  DISCOVERY_UNLOCKED: DiscoveryUnlockedPayloadSchema,
  PROJECT_VIEWED: ProjectViewedPayloadSchema,
  CONVERSION_UPDATED: ConversionUpdatedPayloadSchema,
  LEAD_GENERATED: LeadGeneratedPayloadSchema,
  AGENT_ACTIVATED: AgentActivatedPayloadSchema,
  CAMPAIGN_CREATED: CampaignCreatedPayloadSchema,
  CAMPAIGN_SCHEDULED: CampaignScheduledPayloadSchema,
  CAMPAIGN_PUBLISHED: CampaignPublishedPayloadSchema,
  LIVE_EVENT_STARTED: LiveEventStartedPayloadSchema,
};

/* Generic Validated Event Envelope */
export const EventSchema = z.object({
  type: EventTypeSchema,
  metadata: EventMetadataSchema,
  payload: z.record(z.string(), z.unknown()),
});
export type DomainEvent = z.infer<typeof EventSchema>;

export function validateDomainEvent(input: unknown): DomainEvent {
  const envelope = EventSchema.parse(input);
  const payloadSchema = EVENT_PAYLOAD_SCHEMAS[envelope.type];
  if (payloadSchema) {
    payloadSchema.parse(envelope.payload);
  }
  return envelope;
}
