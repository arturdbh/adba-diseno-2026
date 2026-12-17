import {
  ExperienceDecision,
  RuleExecution,
  WorldRule,
  WorldRuleSchema,
} from "@/contracts/commands";

/* ============================================================
   DECLARATIVE WORLD RULE ENGINE & EXPERIENCE DECISIONS
   No hardcoded branching: evaluates JSON condition -> action rules
   and logs every decision with score + reason.
   ============================================================ */

export const DEFAULT_WORLD_RULES: WorldRule[] = [
  {
    id: "rule-ig-new-creator",
    ruleName: "Instagram Nuevo → Creator + Branding",
    ruleType: "experience",
    priority: 100,
    active: true,
    conditions: { visitor_type: "new", source: "instagram" },
    actions: { theme: "creator", hero: "branding", command: "SELECT_HERO" },
  },
  {
    id: "rule-google-web-offer",
    ruleName: "Interés Web Alto → Dominio Gratis",
    ruleType: "offer",
    priority: 95,
    active: true,
    conditions: { min_web_interest: 6 },
    actions: { offer: "Dominio GRATIS + SSL", command: "SHOW_WEB_OFFER" },
  },
  {
    id: "rule-dtf-promo-boost",
    ruleName: "Interés DTF UV → Promoción Termos",
    ruleType: "offer",
    priority: 90,
    active: true,
    conditions: { min_dtf_interest: 6 },
    actions: { offer: "10% OFF Termos DTF UV", command: "ACTIVATE_MONTHLY_OFFER" },
  },
  {
    id: "rule-hot-lead-handoff",
    ruleName: "Lead Caliente (Score >= 75) → Escalar Humano",
    ruleType: "escalation",
    priority: 120,
    active: true,
    conditions: { min_conversion_score: 75 },
    actions: { event: "LEAD_ESCALATION_REQUIRED", command: "ESCALATE_HOT_LEAD" },
  },
].map((r) => WorldRuleSchema.parse(r));

export interface RuleEvalContext {
  sessionId: string;
  visitor_type: "new" | "returning";
  source: string;
  web_interest: number;
  dtf_interest: number;
  conversion_score: number;
}

export function evaluateWorldRules(
  rules: WorldRule[],
  ctx: RuleEvalContext
): {
  matchedRules: WorldRule[];
  executions: RuleExecution[];
  decisions: ExperienceDecision[];
} {
  const matchedRules: WorldRule[] = [];
  const executions: RuleExecution[] = [];
  const decisions: ExperienceDecision[] = [];

  const sorted = [...rules]
    .filter((r) => r.active)
    .sort((a, b) => b.priority - a.priority);

  for (const rule of sorted) {
    const t0 = typeof performance !== "undefined" ? performance.now() : 0;
    const c = rule.conditions;
    let matched = true;

    if (c.visitor_type && c.visitor_type !== ctx.visitor_type) matched = false;
    if (c.source && c.source !== ctx.source) matched = false;
    if (
      typeof c.min_web_interest === "number" &&
      ctx.web_interest < c.min_web_interest
    ) {
      matched = false;
    }
    if (
      typeof c.min_dtf_interest === "number" &&
      ctx.dtf_interest < c.min_dtf_interest
    ) {
      matched = false;
    }
    if (
      typeof c.min_conversion_score === "number" &&
      ctx.conversion_score < c.min_conversion_score
    ) {
      matched = false;
    }

    const elapsed =
      typeof performance !== "undefined"
        ? Math.max(0.1, Number((performance.now() - t0).toFixed(2)))
        : 0.2;

    executions.push({
      id: `exec-${rule.id}-${Date.now().toString(36)}`,
      ruleId: rule.id,
      ruleName: rule.ruleName,
      sessionId: ctx.sessionId,
      matched,
      executionTimeMs: elapsed,
      createdAt: new Date(),
    });

    if (matched) {
      matchedRules.push(rule);
      decisions.push({
        id: `dec-${rule.id}-${Date.now().toString(36)}`,
        sessionId: ctx.sessionId,
        decisionType: String(rule.actions.command ?? rule.ruleType.toUpperCase()),
        selectedValue: String(
          rule.actions.offer ?? rule.actions.hero ?? rule.actions.event ?? rule.ruleName
        ),
        score: Number(Math.min(0.99, rule.priority / 120).toFixed(2)),
        reason: {
          ruleName: rule.ruleName,
          conditions: rule.conditions,
          conversionScore: ctx.conversion_score,
        },
        createdAt: new Date(),
      });
    }
  }

  return { matchedRules, executions, decisions };
}
