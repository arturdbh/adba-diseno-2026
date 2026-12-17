import { z } from "zod";
import {
  CampaignObjectiveSchema,
  CampaignStatusSchema,
  HeroSchema,
  SocialPlatformSchema,
  SocialPostFormatSchema,
  SocialPostStatusSchema,
  StorySchema,
  ThemeSchema,
} from "./enums";

/* ============================================================
   CAMPAIGN & SOCIAL MEDIA DIRECTOR CONTRACTS (Zod SSoT)
   Covers both Social Campaigns (Facebook/Instagram + Approval Queue)
   and internal Experience Director Campaigns.
   ============================================================ */

export const CampaignAssetSchema = z.object({
  assetId: z.string(),
  role: z.enum(["hero", "carousel", "story", "reel", "thumbnail"]),
  previewUrl: z.string().optional(),
});
export type CampaignAsset = z.infer<typeof CampaignAssetSchema>;

export const SocialPostSchema = z.object({
  id: z.string(),
  campaignId: z.string().optional(),
  platform: SocialPlatformSchema,
  format: SocialPostFormatSchema,
  status: SocialPostStatusSchema,
  headline: z.string().min(3),
  caption: z.string().min(10),
  assetIds: z.array(z.string()),
  scheduledAt: z.coerce.date().optional(),
  publishedAt: z.coerce.date().optional(),
});
export type SocialPost = z.infer<typeof SocialPostSchema>;

export const CampaignSchema = z.object({
  id: z.string(),
  name: z.string().min(3),
  objective: CampaignObjectiveSchema,
  spotlightHero: HeroSchema,
  theme: ThemeSchema,
  story: StorySchema,
  genomeId: z.string(),
  status: CampaignStatusSchema,
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  budget: z.number().nonnegative().optional(),
  assets: z.array(CampaignAssetSchema),
  posts: z.array(SocialPostSchema),
  tags: z.array(z.string()),
});
export type Campaign = z.infer<typeof CampaignSchema>;

export const ExperienceCampaignSchema = z.object({
  id: z.string(),
  priority: z.number().int().min(1).max(100),
  active: z.boolean(),
  hero: HeroSchema,
  theme: ThemeSchema,
  story: StorySchema,
  forceSpotlight: z.boolean(),
  forceDiscovery: z.boolean(),
  forceRareEvents: z.boolean(),
});
export type ExperienceCampaign = z.infer<typeof ExperienceCampaignSchema>;

export function validateCampaign(input: unknown): Campaign {
  return CampaignSchema.parse(input);
}
