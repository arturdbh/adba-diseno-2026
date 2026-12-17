import { z } from "zod";

/* ============================================================
   CQRS COMMAND BUS & WORLD RULE ENGINE CONTRACTS (Zod SSoT)
   Separates "Things that happened" (Events) from
   "Things we want to happen" (Commands).
   ============================================================ */

export const CommandTypeSchema = z.enum([
  "SELECT_THEME",
  "SELECT_HERO",
  "SELECT_STORY",
  "ACTIVATE_CAMPAIGN",
  "ACTIVATE_MONTHLY_OFFER",
  "SHOW_WEB_OFFER",
  "GENERATE_ASSET",
  "GENERATE_SOCIAL_POST",
  "CREATE_DISCOVERY",
  "UPDATE_WORLD_STATE",
  "GENERATE_SEO_PAGE",
  "TRIGGER_DREAM_EVENT",
  "SHOW_SPECIAL_EXPERIENCE",
  "BOOST_HERO",
  "ROTATE_SPOTLIGHT",
  "ESCALATE_HOT_LEAD",
]);
export type CommandType = z.infer<typeof CommandTypeSchema>;

export const CommandStatusSchema = z.enum([
  "pending",
  "processing",
  "completed",
  "failed",
  "cancelled",
]);
export type CommandStatus = z.infer<typeof CommandStatusSchema>;

export const CommandSchema = z.object({
  id: z.string(),
  commandType: CommandTypeSchema,
  aggregateId: z.string(),
  payload: z.record(z.string(), z.unknown()),
  status: CommandStatusSchema,
  priority: z.number().int().default(100),
  retryCount: z.number().int().min(0).default(0),
  createdAt: z.coerce.date(),
  startedAt: z.coerce.date().optional(),
  completedAt: z.coerce.date().optional(),
  result: z.record(z.string(), z.unknown()).optional(),
});
export type CommandRecord = z.infer<typeof CommandSchema>;

export const ExperienceDecisionSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  decisionType: z.string(),
  selectedValue: z.string(),
  score: z.number().min(0).max(1),
  reason: z.record(z.string(), z.unknown()),
  createdAt: z.coerce.date(),
});
export type ExperienceDecision = z.infer<typeof ExperienceDecisionSchema>;

export const WorldRuleSchema = z.object({
  id: z.string(),
  ruleName: z.string().min(3),
  ruleType: z.enum(["experience", "offer", "campaign", "escalation"]),
  priority: z.number().int().default(100),
  active: z.boolean().default(true),
  conditions: z.record(z.string(), z.unknown()),
  actions: z.record(z.string(), z.unknown()),
});
export type WorldRule = z.infer<typeof WorldRuleSchema>;

export const RuleExecutionSchema = z.object({
  id: z.string(),
  ruleId: z.string(),
  ruleName: z.string(),
  sessionId: z.string(),
  matched: z.boolean(),
  executionTimeMs: z.number().nonnegative(),
  createdAt: z.coerce.date(),
});
export type RuleExecution = z.infer<typeof RuleExecutionSchema>;

export const LeadQualificationSchema = z.object({
  conversationId: z.string(),
  intent: z.string(),
  urgency: z.enum(["low", "medium", "high"]),
  budgetEstimateMxn: z.number().nonnegative().optional(),
  leadScore: z.number().min(0).max(100),
  qualificationStatus: z.enum([
    "browser",
    "qualifying",
    "qualified",
    "human_handoff_required",
  ]),
  escalationRequired: z.boolean(),
  recommendedOffer: z.string(),
});
export type LeadQualification = z.infer<typeof LeadQualificationSchema>;
