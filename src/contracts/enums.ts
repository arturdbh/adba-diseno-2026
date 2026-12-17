import { z } from "zod";

/* ============================================================
   ADBA EXPERIENCE SCHEMA v1.0 — Canonical Enums (Zod SSoT)
   ============================================================ */

export const ThemeSchema = z.enum([
  "black",
  "luxury",
  "creator",
  "industrial",
  "neon",
]);
export type Theme = z.infer<typeof ThemeSchema>;

export const StorySchema = z.enum([
  "entrepreneur",
  "cafeteria",
  "restaurant",
  "medical",
  "corporate",
  "retail",
]);
export type Story = z.infer<typeof StorySchema>;

export const HeroSchema = z.enum([
  "branding",
  "web",
  "dtf_uv",
  "dtf_textil",
  "printing",
  "promotional",
]);
export type Hero = z.infer<typeof HeroSchema>;

export const DiscoveryTierSchema = z.enum([
  "common",
  "uncommon",
  "rare",
  "legendary",
]);
export type DiscoveryTier = z.infer<typeof DiscoveryTierSchema>;

export const ConversionStateSchema = z.enum([
  "browser",
  "interested",
  "engaged",
  "buyer",
  "hot_lead",
]);
export type ConversionStateValue = z.infer<typeof ConversionStateSchema>;

export const AgentTypeSchema = z.enum([
  "commerce",
  "design",
  "production",
  "web",
  "curator",
  "social",
]);
export type AgentTypeValue = z.infer<typeof AgentTypeSchema>;

export const TrafficSourceSchema = z.enum([
  "google",
  "instagram",
  "facebook",
  "tiktok",
  "direct",
]);
export type TrafficSourceValue = z.infer<typeof TrafficSourceSchema>;

export const DeviceTypeSchema = z.enum(["mobile", "tablet", "desktop"]);
export type DeviceTypeValue = z.infer<typeof DeviceTypeSchema>;

export const SocialPlatformSchema = z.enum(["facebook", "instagram"]);
export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;

export const SocialPostFormatSchema = z.enum([
  "reel",
  "post",
  "carousel",
  "story",
]);
export type SocialPostFormat = z.infer<typeof SocialPostFormatSchema>;

export const SocialPostStatusSchema = z.enum([
  "draft",
  "approved",
  "scheduled",
  "published",
]);
export type SocialPostStatus = z.infer<typeof SocialPostStatusSchema>;

export const CampaignObjectiveSchema = z.enum([
  "awareness",
  "engagement",
  "traffic",
  "sales",
  "showcase",
  "branding",
]);
export type CampaignObjective = z.infer<typeof CampaignObjectiveSchema>;

export const CampaignStatusSchema = z.enum([
  "draft",
  "pending",
  "approved",
  "scheduled",
  "active",
  "paused",
  "completed",
]);
export type CampaignStatus = z.infer<typeof CampaignStatusSchema>;
