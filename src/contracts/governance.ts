import { z } from "zod";
import { HeroSchema, StorySchema, ThemeSchema } from "./enums";
import { MonthlyOfferSchema } from "./runtime";

/* ============================================================
   GOVERNANCE, WORLD MODES, BOS PRODUCTION BOARD & QUOTATION
   ============================================================ */

export const WorldModeSchema = z.enum([
  "NORMAL",
  "SALES",
  "PORTFOLIO",
  "WEB_FOCUS",
  "DTF_FOCUS",
  "LAUNCH_MODE",
]);
export type WorldMode = z.infer<typeof WorldModeSchema>;

export const CockpitRoleModeSchema = z.enum([
  "direccion",
  "operador",
  "marketing",
  "produccion",
  "seo",
]);
export type CockpitRoleMode = z.infer<typeof CockpitRoleModeSchema>;

export const CustomerPipelineStageSchema = z.enum([
  "VISITOR",
  "LEAD",
  "QUALIFIED",
  "QUOTED",
  "APPROVED",
  "IN_PRODUCTION",
  "DELIVERED",
  "LOYAL_CUSTOMER",
]);
export type CustomerPipelineStage = z.infer<typeof CustomerPipelineStageSchema>;

export const ProductionJobStatusSchema = z.enum([
  "PENDING",
  "DESIGN",
  "APPROVED",
  "PRINTING",
  "FINISHING",
  "DELIVERED",
]);
export type ProductionJobStatus = z.infer<typeof ProductionJobStatusSchema>;

export const ProductionJobSchema = z.object({
  id: z.string(),
  orderCode: z.string(),
  customerName: z.string(),
  serviceType: z.string(),
  quantityLabel: z.string(),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  status: ProductionJobStatusSchema,
  dueLabel: z.string(),
});
export type ProductionJob = z.infer<typeof ProductionJobSchema>;

export const GovernanceCheckResultSchema = z.object({
  ruleId: z.string(),
  ruleName: z.string(),
  passed: z.boolean(),
  detail: z.string(),
});
export type GovernanceCheckResult = z.infer<typeof GovernanceCheckResultSchema>;

export const ExperiencePackageSchema = z.object({
  worldMode: WorldModeSchema,
  theme: ThemeSchema,
  hero: HeroSchema,
  story: StorySchema,
  hasHero: z.boolean(),
  hasWhatsAppVisible: z.boolean(),
  activeOffer: MonthlyOfferSchema.nullable(),
  genomeLocked: z.boolean(),
});
export type ExperiencePackage = z.infer<typeof ExperiencePackageSchema>;
