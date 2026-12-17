/* ============================================================
   ADBA EXPERIENCE OS — Core Types & Contracts
   ============================================================ */

export type ThemeId = "black" | "creator" | "industrial" | "luxury" | "neon";

export type StoryId =
  | "cafeteria"
  | "restaurant"
  | "corporate"
  | "medical"
  | "entrepreneur";

export type HeroId =
  | "dtf_uv"
  | "dtf_textil"
  | "branding"
  | "printing"
  | "web";

export type UniverseId =
  | "crear-marca"
  | "personalizar-productos"
  | "produccion-impresa"
  | "presencia-digital";

export type RarityLevel = "common" | "rare" | "legendary";

export type VisualIntensity = "minimal" | "balanced" | "immersive";

export type TimeAtmosphere = "morning" | "afternoon" | "night";

export type TrafficSource =
  | "google"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "direct";

export type DeviceType = "mobile" | "tablet" | "desktop";

export type SeasonEventId =
  | "normal"
  | "buen_fin"
  | "navidad"
  | "aniversario"
  | "lanzamiento_web";

export enum ConversionState {
  BROWSER = "BROWSER",
  INTERESTED = "INTERESTED",
  BUYER = "BUYER",
  HOT_LEAD = "HOT_LEAD",
}

export enum AgentType {
  COMMERCE = "COMMERCE",
  CREATIVE = "CREATIVE",
  TECHNICAL = "TECHNICAL",
  WEB = "WEB",
  CURATOR = "CURATOR",
}

export interface VisualGenome {
  permanentIdentity: {
    obsidianBase: string;
    obsidianSurface: string;
    textPrimary: string;
    textMuted: string;
    typography: [string, string];
    signatureElements: string[];
  };
  themeId: ThemeId;
  editionName: string;
  tagline: string;
  accentPrimary: string;
  accentSecondary: string;
  accentGlow: string;
  borderGlow: string;
  beamGradient: string;
  motionStyle: "cinematic" | "elegant" | "energetic";
  lighting: "soft" | "studio" | "neon";
  composition: "minimal" | "editorial" | "immersive";
}

export interface MemoryRecord {
  visitorId: string;
  heroesSeen: HeroId[];
  storiesSeen: StoryId[];
  showcasesSeen: string[];
  discoveriesUnlocked: string[];
  rareEventsSeen: string[];
  totalSessions: number;
  lastVisitIso: string;
}

export interface BehaviorProfile {
  webInterest: number;
  brandingInterest: number;
  dtfInterest: number;
  printingInterest: number;
  promoInterest: number;
  quoteActions: number;
  whatsappClicks: number;
  primaryIntent: HeroId;
}

export interface LiveEvent {
  id: SeasonEventId;
  name: string;
  badge: string;
  narrativeHook: string;
  activeTheme: ThemeId;
  spotlight: HeroId;
  promoCallout?: string;
}

export interface SessionContext {
  visitorId: string;
  visitorType: "new" | "returning";
  source: TrafficSource;
  device: DeviceType;
  hour: number;
  atmosphere: TimeAtmosphere;
  seasonEvent: SeasonEventId;
  campaign?: HeroId;
  weekNumber: number;
}

export interface ExperienceWeights {
  season: number;
  behavior: number;
  campaign: number;
  hour: number;
  rarity: number;
  rotation: number;
}

export interface DreamVariation {
  active: boolean;
  codeName: string;
  title: string;
  description: string;
  visualEffect: "prism_refraction" | "obsidian_gold_dust" | "aurora_beam";
}

export interface CuratedPortfolioResult {
  featured: PortfolioItem[];
  supporting: PortfolioItem[];
  hiddenGem: PortfolioItem;
}

export interface ExperienceProfile {
  id: string;
  theme: ThemeId;
  genome: VisualGenome;
  story: StoryId;
  hero: HeroId;
  spotlight: HeroId;
  rarityLevel: RarityLevel;
  visualIntensity: VisualIntensity;
  atmosphere: TimeAtmosphere;
  activeEvent: LiveEvent;
  dream: DreamVariation;
  conversionState: ConversionState;
  conversionScore: number;
  recommendedAgents: AgentType[];
  weights: ExperienceWeights;
  coherenceNote: string;
  assetCacheKeys: string[];
}

export interface HeroVariantData {
  id: HeroId;
  eyebrow: string;
  headline: string;
  accentWord: string;
  subheadline: string;
  image: string;
  smartObject: {
    name: string;
    category: string;
    storyStage: string;
    detailsStage: {
      technique: string;
      turnaround: string;
      minOrder: string;
      highlight: string;
    };
    quotePreset: {
      productKey: ConfiguratorProductId;
      startingPrice: string;
    };
  };
  metrics: { label: string; value: string }[];
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category:
    | "WEB"
    | "DTF UV"
    | "DTF TEXTIL"
    | "LONAS"
    | "BRANDING"
    | "PROMOCIONALES";
  heroAffinity: HeroId;
  storyAffinity: StoryId;
  image: string;
  summary: string;
  deliverables: string[];
  impactMetric: string;
  isHiddenGem?: boolean;
}

export interface ExplorerStepNode {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  highlights: string[];
  image: string;
  estimatedRange: string;
  deliveryTime: string;
  configuratorKey?: ConfiguratorProductId;
}

export interface UniverseData {
  id: UniverseId;
  code: string;
  title: string;
  objective: string;
  tagline: string;
  accent: string;
  heroAffinity: HeroId;
  image: string;
  explorerPath: ExplorerStepNode[];
}

export interface BusinessDeliverable {
  id: string;
  name: string;
  category: string;
  role: string;
  description: string;
  unitEstimate: string;
  basePriceMxn: number;
  essential: boolean;
}

export interface BusinessBlueprint {
  storyId: StoryId;
  label: string;
  shortTitle: string;
  questionEcho: string;
  narrativeTitle: string;
  narrativeSummary: string;
  image: string;
  beforePainPoints: string[];
  afterTransformation: string[];
  deliverables: BusinessDeliverable[];
  timelineWeeks: string;
}

export type ConfiguratorProductId =
  | "termo_dtf_uv"
  | "playera_dtf_textil"
  | "lona_espectacular"
  | "sitio_web";

export interface AgentMessage {
  id: string;
  sender: "user" | "agent";
  agentType?: AgentType;
  agentName?: string;
  agentRole?: string;
  content: string;
  suggestedAction?: {
    label: string;
    targetSection: string;
  };
  timestamp: string;
}
