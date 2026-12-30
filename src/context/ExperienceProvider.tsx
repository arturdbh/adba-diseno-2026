"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Campaign,
  DomainEvent,
  EventType,
  ExperienceScore,
  LiveExperienceContext,
  MonthlyOffer,
  SceneTree,
  SocialPostStatus,
  VisitorMood,
  WorldState,
} from "@/contracts";
import { trackAdbaEvent } from "@/lib/analytics-client";
import { attachSocialMediaDirector } from "@/lib/event-bus/consumers/social-media-director";
import { experienceEventBus } from "@/lib/event-bus/event-bus";
import {
  experienceEventStore,
  VisitorProjection,
} from "@/lib/event-sourcing/event-store";
import {
  DirectorOverrides,
  experienceDirector,
} from "@/lib/experience-os/experience-director";
import {
  getIsoWeekNumber,
  resolveAtmosphere,
} from "@/lib/experience-os/engines";
import { soundEngine } from "@/lib/experience-os/sound-engine";
import {
  BehaviorProfile,
  ConfiguratorProductId,
  CuratedPortfolioResult,
  DeviceType,
  ExperienceProfile,
  HeroId,
  MemoryRecord,
  SessionContext,
  StoryId,
  TrafficSource,
} from "@/lib/experience-os/types";
import {
  buildLiveSceneTree,
  classifyVisitorMood,
  evaluateExperienceScore,
  resolveActiveOffer,
} from "@/lib/runtime/director-runtime";

interface DiscoveryToast {
  id: string;
  label: string;
}

interface ExperienceContextValue {
  profile: ExperienceProfile;
  worldState: WorldState;
  activeOffer: MonthlyOffer | null;
  visitorMood: { mood: VisitorMood; label: string; guidance: string };
  experienceScore: ExperienceScore;
  sceneTree: SceneTree;
  liveContext: LiveExperienceContext;
  visitorProjection: VisitorProjection;
  context: SessionContext;
  memory: MemoryRecord;
  behavior: BehaviorProfile;
  curatedPortfolio: CuratedPortfolioResult;
  overrides: DirectorOverrides;
  eventLog: DomainEvent[];
  activeCampaign: Campaign | null;
  audioEnabled: boolean;
  directorOpen: boolean;
  agentOpen: boolean;
  agentSeedPrompt: string | null;
  activeConfiguratorProduct: ConfiguratorProductId;
  activeBusinessStory: StoryId;
  activeToast: DiscoveryToast | null;
  setDirectorOpen: (open: boolean) => void;
  openAgentModal: (seedPrompt?: string) => void;
  closeAgentModal: () => void;
  toggleAudio: () => void;
  applyOverrides: (next: Partial<DirectorOverrides>) => void;
  clearOverrides: () => void;
  cycleNextHero: () => void;
  trackInterest: (hero: HeroId, weight?: number) => void;
  trackProjectView: (projectId: string) => void;
  trackQuoteAction: () => void;
  trackWhatsappClick: () => void;
  unlockDiscovery: (id: string, label: string) => void;
  selectConfiguratorProduct: (
    product: ConfiguratorProductId,
    scroll?: boolean
  ) => void;
  selectBusinessStory: (story: StoryId, scroll?: boolean) => void;
  updateSocialPostStatus: (postId: string, nextStatus: SocialPostStatus) => void;
  refreshWorldState: () => Promise<void>;
  resetVisitorMemory: () => void;
}

const DEFAULT_WORLD_STATE: WorldState = {
  id: 1,
  worldMode: "NORMAL",
  activeTheme: "creator",
  activeStory: "cafeteria",
  spotlightHero: "dtf_uv",
  season: "normal",
  featuredProjectId: "proj-nocturne-cafe",
  monthlyOffer: {
    id: "offer-ene-2027",
    title: "Arranque 2027 · Paquetes Web desde $3,500 + IVA e Impresión 24 horas hábiles",
    subtitle: "Col. Obrera, CDMX · Envíos a todo México · WhatsApp 55 8393 8608",
    type: "banner",
    position: "top",
    accent: "spectrum",
    active: true,
    priority: 100,
    minInterestScore: 0,
    ctaText: "Cotizar ahora",
    ctaTarget: "#servicios-directos",
    startsAt: new Date("2026-12-25T00:00:00Z"),
    endsAt: new Date("2027-01-31T23:59:59Z"),
  },
  dreamEventActive: false,
  maintenanceMode: false,
  updatedAt: new Date("2026-12-14T00:00:00Z"),
};

const DEFAULT_CONTEXT: SessionContext = {
  visitorId: "adba-ssr",
  visitorType: "new",
  source: "direct",
  device: "desktop",
  hour: 21,
  atmosphere: "night",
  seasonEvent: "normal",
  weekNumber: 50,
};

const DEFAULT_MEMORY: MemoryRecord = {
  visitorId: "adba-ssr",
  heroesSeen: [],
  storiesSeen: [],
  showcasesSeen: [],
  discoveriesUnlocked: [],
  rareEventsSeen: [],
  totalSessions: 1,
  lastVisitIso: "2026-12-14T00:00:00.000Z",
};

const DEFAULT_BEHAVIOR: BehaviorProfile = {
  webInterest: 1,
  brandingInterest: 1,
  dtfInterest: 2,
  printingInterest: 1,
  promoInterest: 1,
  quoteActions: 0,
  whatsappClicks: 0,
  primaryIntent: "dtf_uv",
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [worldState, setWorldState] = useState<WorldState>(DEFAULT_WORLD_STATE);
  const [sessionContext, setSessionContext] =
    useState<SessionContext>(DEFAULT_CONTEXT);
  const [memory, setMemory] = useState<MemoryRecord>(DEFAULT_MEMORY);
  const [behavior, setBehavior] = useState<BehaviorProfile>(DEFAULT_BEHAVIOR);
  const [overrides, setOverrides] = useState<DirectorOverrides>({
    hero: "dtf_uv",
    theme: "creator",
    rarity: "common",
    dreamActive: false,
  });

  const [eventLog, setEventLog] = useState<DomainEvent[]>([]);
  const [activeCampaign, setActiveCampaign] = useState<Campaign | null>(null);

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [directorOpen, setDirectorOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentSeedPrompt, setAgentSeedPrompt] = useState<string | null>(null);
  const [activeConfiguratorProduct, setActiveConfiguratorProduct] =
    useState<ConfiguratorProductId>("termo_dtf_uv");
  const [activeBusinessStory, setActiveBusinessStory] =
    useState<StoryId>("cafeteria");
  const [activeToast, setActiveToast] = useState<DiscoveryToast | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);
  const sessionIdRef = useRef(`sess-${Date.now().toString(36)}`);
  const correlationIdRef = useRef(`corr-${Date.now().toString(36)}`);

  const publishEvent = useCallback(
    (
      type: EventType,
      payload: Record<string, unknown>,
      source = "ExperienceDirector",
      visitorIdOverride?: string
    ) => {
      try {
        const visitorId = visitorIdOverride ?? sessionContext.visitorId;
        const published = experienceEventBus.publish(type, payload, {
          correlationId: correlationIdRef.current,
          sessionId: sessionIdRef.current,
          visitorId,
          source,
        });

        // Persist immutably into Event Store stream for Replay & Projections
        experienceEventStore.appendSync({
          streamId: `visitor-${visitorId}`,
          aggregateId: visitorId,
          aggregateType: "visitor",
          eventId: published.metadata.eventId,
          eventType: published.type,
          payload: published.payload,
          metadata: {
            source: published.metadata.source,
            sessionId: published.metadata.sessionId,
            correlationId: published.metadata.correlationId,
          },
        });
      } catch (err) {
        console.error(`[ADBA EventBus] Validation failed for ${type}:`, err);
      }
    },
    [sessionContext.visitorId]
  );

  const showToast = useCallback((id: string, label: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setActiveToast({ id, label });
    toastTimerRef.current = setTimeout(() => {
      setActiveToast(null);
    }, 3600);
  }, []);

  const refreshWorldState = useCallback(async () => {
    try {
      const res = await fetch("/api/world-state", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.worldState) {
        const ws = data.worldState as Partial<WorldState>;
        setWorldState((prev) => ({
          ...prev,
          ...ws,
          monthlyOffer: ws.monthlyOffer ?? prev.monthlyOffer,
        }));
        const mappedHero =
          ws.spotlightHero === "promotional"
            ? "dtf_uv"
            : ws.spotlightHero;
        const mappedStory =
          ws.activeStory === "retail" ? "entrepreneur" : ws.activeStory;
        setOverrides((prev) => ({
          ...prev,
          theme: ws.activeTheme ?? prev.theme,
          seasonEvent: ws.season ?? prev.seasonEvent,
          dreamActive: ws.dreamEventActive ?? prev.dreamActive,
          rarity: ws.dreamEventActive ? "rare" : prev.rarity,
          story: mappedStory ?? prev.story,
          hero: prev.hero ?? mappedHero,
        }));
      }
    } catch {
      // Fallback safely to default WorldState
    }
  }, []);

  // Subscribe to Event Bus + attach Social Media Director consumer
  useEffect(() => {
    const unsubAll = experienceEventBus.subscribeAll(() => {
      setEventLog(experienceEventBus.getHistory());
    });

    const unsubSocial = attachSocialMediaDirector(
      experienceEventBus,
      (campaign) => {
        setActiveCampaign(campaign);
      }
    );

    return () => {
      unsubAll();
      unsubSocial();
    };
  }, []);

  // Hydrate backend WorldState + client session once on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const loadedMemory = experienceDirector.memoryEngine.load();
    const loadedBehavior = experienceDirector.behaviorEngine.load();

    const now = new Date();
    const hour = now.getHours();
    const atmosphere = resolveAtmosphere(hour);
    const weekNumber = getIsoWeekNumber(now);

    const width = window.innerWidth;
    const device: DeviceType =
      width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";

    const params = new URLSearchParams(window.location.search);
    const sourceParam = params.get("source") as TrafficSource | null;
    const validSources: TrafficSource[] = [
      "google",
      "instagram",
      "facebook",
      "tiktok",
      "direct",
    ];
    const source: TrafficSource =
      sourceParam && validSources.includes(sourceParam)
        ? sourceParam
        : "direct";

    const campaignParam = params.get("campaign") as HeroId | null;
    const validHeroes: HeroId[] = [
      "dtf_uv",
      "dtf_textil",
      "branding",
      "printing",
      "web",
    ];
    const campaign =
      campaignParam && validHeroes.includes(campaignParam)
        ? campaignParam
        : undefined;

    const nextSessions =
      loadedMemory.heroesSeen.length > 0 ? loadedMemory.totalSessions + 1 : 1;

    const hydratedContext: SessionContext = {
      visitorId: loadedMemory.visitorId,
      visitorType: nextSessions > 1 ? "returning" : "new",
      source,
      device,
      hour,
      atmosphere,
      seasonEvent: "normal",
      campaign,
      weekNumber,
    };

    const initialProfile = experienceDirector.buildExperience(
      hydratedContext,
      { ...loadedMemory, totalSessions: nextSessions },
      loadedBehavior
    );

    const updatedMemory = experienceDirector.memoryEngine.recordHeroSeen(
      { ...loadedMemory, totalSessions: nextSessions },
      initialProfile.hero
    );

    setSessionContext(hydratedContext);
    setMemory(updatedMemory);
    setBehavior(loadedBehavior);
    setActiveBusinessStory(initialProfile.story);

    setOverrides({
      hero: initialProfile.hero,
      rarity: initialProfile.rarityLevel,
      dreamActive: initialProfile.dream.active,
    });

    const vId = hydratedContext.visitorId;
    publishEvent(
      "VISITOR_ENTERED",
      {
        visitorType: hydratedContext.visitorType,
        trafficSource: hydratedContext.source,
        device: hydratedContext.device,
        sessionCount: nextSessions,
      },
      "ExperienceDirector",
      vId
    );
    publishEvent(
      "THEME_SELECTED",
      {
        themeId: initialProfile.theme,
        editionName: initialProfile.genome.editionName,
        reason: `season:${initialProfile.activeEvent.id}+atmosphere:${initialProfile.atmosphere}`,
      },
      "ThemeEngine",
      vId
    );
    publishEvent(
      "STORY_SELECTED",
      {
        storyId: initialProfile.story,
        reason: `source:${hydratedContext.source}`,
      },
      "StoryEngine",
      vId
    );
    publishEvent(
      "HERO_SELECTED",
      {
        heroId: initialProfile.hero,
        spotlightHero: initialProfile.spotlight,
        themeId: initialProfile.theme,
        storyId: initialProfile.story,
        isSpotlightMatch: initialProfile.hero === initialProfile.spotlight,
      },
      "HeroEngine",
      vId
    );

    // Defer world-state sync until browser is idle so initial render stays instant
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof w.requestIdleCallback === "function") {
      w.requestIdleCallback(() => void refreshWorldState(), { timeout: 2500 });
    } else {
      window.setTimeout(() => void refreshWorldState(), 1200);
    }
  }, [publishEvent, refreshWorldState]);

  const profile = useMemo(
    () =>
      experienceDirector.buildExperience(
        sessionContext,
        memory,
        behavior,
        overrides
      ),
    [sessionContext, memory, behavior, overrides]
  );

  const curatedPortfolio = useMemo(
    () =>
      experienceDirector.portfolioCurator.curate(
        behavior.primaryIntent,
        profile.story,
        memory.showcasesSeen
      ),
    [behavior.primaryIntent, profile.story, memory.showcasesSeen]
  );

  const activeOffer = useMemo(
    () => resolveActiveOffer(worldState, behavior),
    [worldState, behavior]
  );

  const visitorMood = useMemo(
    () => classifyVisitorMood(memory, behavior, profile.conversionScore),
    [memory, behavior, profile.conversionScore]
  );

  const experienceScore = useMemo(
    () => evaluateExperienceScore(profile, memory, behavior),
    [profile, memory, behavior]
  );

  const { context: liveContext, sceneTree } = useMemo(
    () =>
      buildLiveSceneTree(
        profile,
        sessionIdRef.current,
        sessionContext.visitorId,
        memory,
        activeCampaign?.id
      ),
    [profile, sessionContext.visitorId, memory, activeCampaign?.id]
  );

  const visitorProjection = useMemo(
    () => experienceEventStore.replayVisitor(sessionContext.visitorId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessionContext.visitorId, eventLog.length]
  );

  // Keep unified ArtStock Obsidian + Crimson palette across every page
  useEffect(() => {
    const vars = experienceDirector.visualGenomeEngine.toCssVariables(
      profile.genome
    );
    const root = document.documentElement;
    for (const [k, v] of Object.entries(vars)) {
      if (
        k === "--adba-base" ||
        k === "--adba-surface" ||
        k === "--adba-beam" ||
        k === "--adba-accent" ||
        k === "--adba-accent-secondary" ||
        k === "--adba-glow"
      ) {
        continue;
      }
      root.style.setProperty(k, v);
    }
    root.style.setProperty("--adba-base", "#0a1019");
    root.style.setProperty("--adba-surface", "#111a27");
    root.style.setProperty("--adba-accent", "#38bdf8");
    root.style.setProperty("--adba-accent-secondary", "#7dd3fc");
    root.style.setProperty("--adba-glow", "rgba(125,211,252, 0.35)");
  }, [profile.genome]);

  const toggleAudio = useCallback(() => {
    const next = soundEngine.toggle();
    setAudioEnabled(next);
    if (next) soundEngine.playTone(440, 0.12);
  }, []);

  const applyOverrides = useCallback(
    (next: Partial<DirectorOverrides>) => {
      soundEngine.playTone(580, 0.08);
      setOverrides((prev) => ({ ...prev, ...next }));
      if (next.story) setActiveBusinessStory(next.story);

      const resolvedHero = next.hero ?? profile.hero;
      const resolvedTheme = next.theme ?? profile.theme;
      const resolvedStory = next.story ?? profile.story;

      if (next.seasonEvent && next.seasonEvent !== "normal") {
        publishEvent(
          "LIVE_EVENT_STARTED",
          {
            liveEventId: next.seasonEvent,
            title: next.seasonEvent,
            spotlightHero: resolvedHero,
            activeTheme: resolvedTheme,
          },
          "LiveEventDirector"
        );
      } else if (next.theme) {
        publishEvent(
          "THEME_CHANGED",
          {
            themeId: resolvedTheme,
            editionName: resolvedTheme,
            reason: "director_override",
          },
          "DirectorConsole"
        );
      }

      if (next.hero) {
        publishEvent(
          "HERO_SELECTED",
          {
            heroId: resolvedHero,
            spotlightHero: resolvedHero,
            themeId: resolvedTheme,
            storyId: resolvedStory,
            isSpotlightMatch: true,
          },
          "DirectorConsole"
        );
      }
    },
    [profile.hero, profile.story, profile.theme, publishEvent]
  );

  const clearOverrides = useCallback(() => {
    soundEngine.playTone(390, 0.08);
    setOverrides({ rarity: "common", dreamActive: false });
  }, []);

  const cycleNextHero = useCallback(() => {
    soundEngine.playTone(620, 0.09);
    const nextHero = experienceDirector.heroEngine.getNextHero(profile.hero);
    setMemory((m) =>
      experienceDirector.memoryEngine.recordHeroSeen(m, nextHero)
    );
    setOverrides((prev) => ({ ...prev, hero: nextHero }));

    publishEvent(
      "HERO_SELECTED",
      {
        heroId: nextHero,
        spotlightHero: nextHero,
        themeId: profile.theme,
        storyId: profile.story,
        isSpotlightMatch: true,
      },
      "HeroEngine"
    );
  }, [profile.hero, profile.story, profile.theme, publishEvent]);

  const trackInterest = useCallback(
    (hero: HeroId, weight = 2) => {
      setBehavior((prev) => {
        const next = experienceDirector.behaviorEngine.recordSignal(prev, {
          type: "interest",
          hero,
          weight,
        });
        const conv = experienceDirector.conversionEngine.evaluate(next);
        publishEvent(
          "CONVERSION_UPDATED",
          {
            conversionState: conv.state.toLowerCase(),
            conversionScore: conv.score,
          },
          "ConversionEngine"
        );
        return next;
      });
    },
    [publishEvent]
  );

  const trackProjectView = useCallback(
    (projectId: string) => {
      setMemory((prev) =>
        experienceDirector.memoryEngine.recordProjectSeen(prev, projectId)
      );
      publishEvent("PROJECT_VIEWED", { projectId }, "ShowcaseEngine");
    },
    [publishEvent]
  );

  const trackQuoteAction = useCallback(() => {
    setBehavior((prev) => {
      const next = experienceDirector.behaviorEngine.recordSignal(prev, {
        type: "quote",
      });
      const conv = experienceDirector.conversionEngine.evaluate(next);
      publishEvent(
        "CONVERSION_UPDATED",
        {
          conversionState: conv.state.toLowerCase(),
          conversionScore: conv.score,
        },
        "ProductConfigurator"
      );
      return next;
    });
  }, [publishEvent]);

  const trackWhatsappClick = useCallback(() => {
    trackAdbaEvent("whatsapp_click", "whatsapp_cta");
    setBehavior((prev) => {
      const next = experienceDirector.behaviorEngine.recordSignal(prev, {
        type: "whatsapp",
      });
      const conv = experienceDirector.conversionEngine.evaluate(next);
      publishEvent(
        "LEAD_GENERATED",
        {
          leadScore: conv.score,
          conversionState: conv.state.toLowerCase(),
          trigger: "whatsapp_dispatch",
        },
        "LeadGenerator"
      );
      return next;
    });
  }, [publishEvent]);

  const unlockDiscovery = useCallback(
    (id: string, label: string) => {
      setMemory((prev) => {
        if (prev.discoveriesUnlocked.includes(id)) return prev;
        soundEngine.playTone(760, 0.14);
        showToast(id, label);
        publishEvent(
          "DISCOVERY_UNLOCKED",
          {
            discoveryId: id,
            label,
            tier:
              id.includes("monolith") || id.includes("secret")
                ? "rare"
                : "common",
          },
          "DiscoveryEngine"
        );
        return experienceDirector.memoryEngine.unlockDiscovery(prev, id);
      });
    },
    [publishEvent, showToast]
  );

  const selectConfiguratorProduct = useCallback(
    (product: ConfiguratorProductId, scroll = true) => {
      setActiveConfiguratorProduct(product);
      trackQuoteAction();
      if (scroll && typeof document !== "undefined") {
        document
          .getElementById("configurator")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [trackQuoteAction]
  );

  const selectBusinessStory = useCallback(
    (story: StoryId, scroll = false) => {
      setActiveBusinessStory(story);
      setOverrides((prev) => ({ ...prev, story }));
      publishEvent(
        "STORY_SELECTED",
        { storyId: story, reason: "build_your_business" },
        "BuildYourBusiness"
      );
      if (scroll && typeof document !== "undefined") {
        document
          .getElementById("build-your-business")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [publishEvent]
  );

  const updateSocialPostStatus = useCallback(
    (postId: string, nextStatus: SocialPostStatus) => {
      setActiveCampaign((prev) => {
        if (!prev) return prev;
        const targetPost = prev.posts.find((p) => p.id === postId);
        if (!targetPost) return prev;

        const now = new Date();
        const updatedPosts = prev.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                status: nextStatus,
                scheduledAt:
                  nextStatus === "scheduled"
                    ? new Date(now.getTime() + 24 * 60 * 60 * 1000)
                    : p.scheduledAt,
                publishedAt: nextStatus === "published" ? now : p.publishedAt,
              }
            : p
        );

        if (nextStatus === "scheduled") {
          publishEvent(
            "CAMPAIGN_SCHEDULED",
            {
              campaignId: prev.id,
              postId,
              platform: targetPost.platform,
              scheduledAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
            },
            "ApprovalEngine"
          );
        } else if (nextStatus === "published") {
          publishEvent(
            "CAMPAIGN_PUBLISHED",
            {
              campaignId: prev.id,
              postId,
              platform: targetPost.platform,
              publishedAt: now,
            },
            "PublishingEngine"
          );
        }

        const allApprovedOrMore = updatedPosts.every(
          (p) => p.status !== "draft"
        );
        return {
          ...prev,
          status: allApprovedOrMore ? "scheduled" : prev.status,
          posts: updatedPosts,
        };
      });
    },
    [publishEvent]
  );

  const openAgentModal = useCallback(
    (seedPrompt?: string) => {
      soundEngine.playTone(660, 0.09);
      setAgentSeedPrompt(seedPrompt ?? null);
      setAgentOpen(true);
      publishEvent(
        "AGENT_ACTIVATED",
        {
          agentType: "commerce",
          promptPreview: seedPrompt?.slice(0, 60),
        },
        "AgentDirector"
      );
    },
    [publishEvent]
  );

  const closeAgentModal = useCallback(() => {
    setAgentOpen(false);
    setAgentSeedPrompt(null);
  }, []);

  const resetVisitorMemory = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("adba_experience_memory_v1");
      window.localStorage.removeItem("adba_experience_behavior_v1");
    }
    experienceEventBus.clearHistory();
    experienceEventStore.clear();
    setEventLog([]);
    setMemory(DEFAULT_MEMORY);
    setBehavior(DEFAULT_BEHAVIOR);
    setOverrides({ rarity: "common", dreamActive: false });
    showToast("reset", "Memoria de sesión y Event Store reiniciados");
  }, [showToast]);

  const value = useMemo<ExperienceContextValue>(
    () => ({
      profile,
      worldState,
      activeOffer,
      visitorMood,
      experienceScore,
      sceneTree,
      liveContext,
      visitorProjection,
      context: sessionContext,
      memory,
      behavior,
      curatedPortfolio,
      overrides,
      eventLog,
      activeCampaign,
      audioEnabled,
      directorOpen,
      agentOpen,
      agentSeedPrompt,
      activeConfiguratorProduct,
      activeBusinessStory,
      activeToast,
      setDirectorOpen,
      openAgentModal,
      closeAgentModal,
      toggleAudio,
      applyOverrides,
      clearOverrides,
      cycleNextHero,
      trackInterest,
      trackProjectView,
      trackQuoteAction,
      trackWhatsappClick,
      unlockDiscovery,
      selectConfiguratorProduct,
      selectBusinessStory,
      updateSocialPostStatus,
      refreshWorldState,
      resetVisitorMemory,
    }),
    [
      profile,
      worldState,
      activeOffer,
      visitorMood,
      experienceScore,
      sceneTree,
      liveContext,
      visitorProjection,
      sessionContext,
      memory,
      behavior,
      curatedPortfolio,
      overrides,
      eventLog,
      activeCampaign,
      audioEnabled,
      directorOpen,
      agentOpen,
      agentSeedPrompt,
      activeConfiguratorProduct,
      activeBusinessStory,
      activeToast,
      openAgentModal,
      closeAgentModal,
      toggleAudio,
      applyOverrides,
      clearOverrides,
      cycleNextHero,
      trackInterest,
      trackProjectView,
      trackQuoteAction,
      trackWhatsappClick,
      unlockDiscovery,
      selectConfiguratorProduct,
      selectBusinessStory,
      updateSocialPostStatus,
      refreshWorldState,
      resetVisitorMemory,
    ]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error("useExperience must be used inside ExperienceProvider");
  }
  return ctx;
}
