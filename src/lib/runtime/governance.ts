import {
  ExperiencePackage,
  GovernanceCheckResult,
  ProductionJob,
  WorldMode,
} from "@/contracts/governance";
import { Hero, Theme } from "@/contracts";

/* ============================================================
   EXPERIENCE GOVERNANCE & SAFETY GUARDRAILS
   Ensures no AI agent or override can break ADBA's brand DNA
   or hide critical conversion paths.
   ============================================================ */

export const WORLD_MODE_PRESETS: Record<
  WorldMode,
  {
    label: string;
    description: string;
    recommendedTheme: Theme;
    recommendedHero: Hero;
  }
> = {
  NORMAL: {
    label: "NORMAL",
    description: "Operación diaria · Conversión y exploración equilibradas.",
    recommendedTheme: "creator",
    recommendedHero: "dtf_uv",
  },
  SALES: {
    label: "SALES",
    description: "Presión comercial alta · Más ofertas, urgencia y CTA directo.",
    recommendedTheme: "industrial",
    recommendedHero: "dtf_uv",
  },
  PORTFOLIO: {
    label: "PORTFOLIO",
    description: "Modo exhibición · Prioriza casos de éxito y showcases.",
    recommendedTheme: "black",
    recommendedHero: "branding",
  },
  WEB_FOCUS: {
    label: "WEB FOCUS",
    description: "Prioridad total a Diseño Web, Next.js y SEO CDMX.",
    recommendedTheme: "creator",
    recommendedHero: "web",
  },
  DTF_FOCUS: {
    label: "DTF FOCUS",
    description: "Prioridad total a Termos DTF UV y Prendas DTF Textil.",
    recommendedTheme: "neon",
    recommendedHero: "dtf_uv",
  },
  LAUNCH_MODE: {
    label: "LAUNCH MODE",
    description: "Lanzamiento especial · Atmósfera Luxury + Dream Engine.",
    recommendedTheme: "luxury",
    recommendedHero: "branding",
  },
};

export function validateExperienceSafety(
  pkg: ExperiencePackage
): { safe: boolean; checks: GovernanceCheckResult[] } {
  const now = new Date();
  const offerNotExpired =
    !pkg.activeOffer ||
    !pkg.activeOffer.active ||
    new Date(pkg.activeOffer.endsAt).getTime() >= now.getTime();

  const checks: GovernanceCheckResult[] = [
    {
      ruleId: "gov-whatsapp",
      ruleName: "No ocultar WhatsApp / ADBA Assistant",
      passed: pkg.hasWhatsAppVisible,
      detail: pkg.hasWhatsAppVisible
        ? "ADBA Assistant y WhatsApp Inteligente visibles."
        : "Violación: canal WhatsApp oculto.",
    },
    {
      ruleId: "gov-hero",
      ruleName: "No eliminar Living Hero",
      passed: pkg.hasHero,
      detail: pkg.hasHero
        ? `Hero activo (${pkg.hero}) renderizado correctamente.`
        : "Violación: Hero ausente.",
    },
    {
      ruleId: "gov-dna",
      ruleName: "Visual DNA Lock (Identidad ADBA)",
      passed: pkg.genomeLocked,
      detail: pkg.genomeLocked
        ? `ADN obsidiana verificado bajo edición ${pkg.theme}.`
        : "Violación: tema fuera del genoma ADBA.",
    },
    {
      ruleId: "gov-offer-expiry",
      ruleName: "No mostrar ofertas vencidas",
      passed: offerNotExpired,
      detail: offerNotExpired
        ? "Vigencia de promociones validada."
        : "Alerta: existe una oferta con fecha vencida activa.",
    },
  ];

  return {
    safe: checks.every((c) => c.passed),
    checks,
  };
}

/* Initial Print Studio BOS Production Board seed */
export const INITIAL_PRODUCTION_JOBS: ProductionJob[] = [
  {
    id: "job-101",
    orderCode: "ADBA-2641",
    customerName: "Nocturne Specialty Coffee",
    serviceType: "Termos DTF UV 20oz",
    quantityLabel: "50 pzas · Negro Mate",
    priority: "urgent",
    status: "PRINTING",
    dueLabel: "Hoy 18:00",
  },
  {
    id: "job-102",
    orderCode: "ADBA-2642",
    customerName: "Brasa Urbana Grill",
    serviceType: "Uniformes DTF Textil",
    quantityLabel: "24 playeras heavyweight",
    priority: "high",
    status: "APPROVED",
    dueLabel: "Mañana 14:00",
  },
  {
    id: "job-103",
    orderCode: "ADBA-2643",
    customerName: "Aurea Dental Clinic",
    serviceType: "Página Web Negocio + Papelería",
    quantityLabel: "Paquete Web $7,500 + IVA + 500 tarjetas",
    priority: "normal",
    status: "DESIGN",
    dueLabel: "Jueves",
  },
  {
    id: "job-104",
    orderCode: "ADBA-2644",
    customerName: "Distrito Aura",
    serviceType: "Impresión Digital Konica Minolta",
    quantityLabel: "120 banners 33×120 cm couché 300g",
    priority: "high",
    status: "FINISHING",
    dueLabel: "Hoy 16:30",
  },
];

export const INITIAL_ESCALATED_CHATS = [
  {
    id: "chat-juan",
    name: "Juan Morales",
    interest: "DTF UV · 50 Termos",
    leadScore: 86,
    state: "Caliente · Handoff",
    preview: "Vi los termos obsidian, los necesito para evento el viernes.",
  },
  {
    id: "chat-sofia",
    name: "Sofía Herrera",
    interest: "Diseño Web CDMX + Branding",
    leadScore: 79,
    state: "Caliente · Handoff",
    preview: "Voy a abrir una cafetería en Roma Norte y quiero el paquete completo.",
  },
];
