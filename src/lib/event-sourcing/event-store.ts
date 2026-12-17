import {
  AggregateType,
  BaseEvent,
  BaseEventSchema,
  EventStream,
  Hero,
  Snapshot,
  SnapshotSchema,
  Story,
  Theme,
} from "@/contracts";

/* ============================================================
   EVENT SOURCING CORE — Immutable Event Store, Concurrency
   Validator, Snapshot Policy (100 events), Replay Engine &
   Read Projections.
   ============================================================ */

export interface EventStore {
  append(
    streamId: string,
    event: BaseEvent,
    expectedVersion?: number
  ): Promise<void>;
  loadStream(streamId: string): Promise<BaseEvent[]>;
  loadSince(streamId: string, version: number): Promise<BaseEvent[]>;
  getSnapshot(aggregateId: string): Promise<Snapshot | null>;
  saveSnapshot(snapshot: Snapshot): Promise<void>;
  listStreams(): EventStream[];
}

export class EventStoreValidator {
  validateVersion(expectedVersion: number, currentVersion: number): void {
    if (expectedVersion !== currentVersion) {
      throw new Error(
        `Concurrency conflict: expected version ${expectedVersion}, got ${currentVersion}`
      );
    }
  }
}

export class ReplayEngine {
  replay<T>(
    initialState: T,
    events: BaseEvent[],
    reducer: (state: T, event: BaseEvent) => T
  ): T {
    return events.reduce(reducer, initialState);
  }
}

export interface VisitorProjection {
  visitorId: string;
  lastTheme: Theme | null;
  lastHero: Hero | null;
  lastStory: Story | null;
  themesSeen: Theme[];
  heroesSeen: Hero[];
  projectsSeen: string[];
  discoveriesUnlocked: string[];
  totalEvents: number;
  sessions: number;
  engagementScore: number;
}

export interface CampaignProjection {
  campaignId: string;
  impressions: number;
  interactions: number;
  scheduledPosts: number;
  publishedPosts: number;
  conversions: number;
}

export function createInitialVisitorProjection(
  visitorId: string
): VisitorProjection {
  return {
    visitorId,
    lastTheme: null,
    lastHero: null,
    lastStory: null,
    themesSeen: [],
    heroesSeen: [],
    projectsSeen: [],
    discoveriesUnlocked: [],
    totalEvents: 0,
    sessions: 0,
    engagementScore: 0,
  };
}

export function visitorProjectionReducer(
  state: VisitorProjection,
  event: BaseEvent
): VisitorProjection {
  const next: VisitorProjection = {
    ...state,
    totalEvents: state.totalEvents + 1,
  };

  switch (event.eventType) {
    case "VISITOR_ENTERED":
      return {
        ...next,
        sessions: next.sessions + 1,
        engagementScore: Math.min(100, next.engagementScore + 5),
      };

    case "THEME_SELECTED":
    case "THEME_CHANGED": {
      const themeId = event.payload.themeId as Theme | undefined;
      if (!themeId) return next;
      return {
        ...next,
        lastTheme: themeId,
        themesSeen: next.themesSeen.includes(themeId)
          ? next.themesSeen
          : [...next.themesSeen, themeId],
      };
    }

    case "HERO_SELECTED": {
      const heroId = event.payload.heroId as Hero | undefined;
      if (!heroId) return next;
      return {
        ...next,
        lastHero: heroId,
        heroesSeen: [...next.heroesSeen.slice(-9), heroId],
        engagementScore: Math.min(100, next.engagementScore + 4),
      };
    }

    case "STORY_SELECTED": {
      const storyId = event.payload.storyId as Story | undefined;
      if (!storyId) return next;
      return {
        ...next,
        lastStory: storyId,
        engagementScore: Math.min(100, next.engagementScore + 6),
      };
    }

    case "PROJECT_VIEWED": {
      const projectId = event.payload.projectId as string | undefined;
      if (!projectId) return next;
      return {
        ...next,
        projectsSeen: next.projectsSeen.includes(projectId)
          ? next.projectsSeen
          : [...next.projectsSeen, projectId],
        engagementScore: Math.min(100, next.engagementScore + 8),
      };
    }

    case "DISCOVERY_UNLOCKED": {
      const discoveryId = event.payload.discoveryId as string | undefined;
      if (!discoveryId) return next;
      return {
        ...next,
        discoveriesUnlocked: next.discoveriesUnlocked.includes(discoveryId)
          ? next.discoveriesUnlocked
          : [...next.discoveriesUnlocked, discoveryId],
        engagementScore: Math.min(100, next.engagementScore + 12),
      };
    }

    case "LEAD_GENERATED":
      return {
        ...next,
        engagementScore: 100,
      };

    default:
      return next;
  }
}

export class InMemoryEventStore implements EventStore {
  private readonly streams = new Map<string, BaseEvent[]>();
  private readonly streamMeta = new Map<string, EventStream>();
  private readonly snapshots = new Map<string, Snapshot>();
  private readonly validator = new EventStoreValidator();
  public readonly replayEngine = new ReplayEngine();
  private readonly snapshotInterval = 100;

  async append(
    streamId: string,
    event: BaseEvent,
    expectedVersion?: number
  ): Promise<void> {
    const validated = BaseEventSchema.parse(event);
    const existing = this.streams.get(streamId) ?? [];
    const currentVersion = existing.length;

    if (typeof expectedVersion === "number") {
      this.validator.validateVersion(expectedVersion, currentVersion);
    }

    const versionedEvent: BaseEvent = {
      ...validated,
      version: currentVersion + 1,
    };

    const nextList = [...existing, versionedEvent];
    this.streams.set(streamId, nextList);
    this.streamMeta.set(streamId, {
      streamId,
      aggregateId: validated.aggregateId,
      aggregateType: validated.aggregateType,
      currentVersion: nextList.length,
    });

    // Automatic Snapshot Policy: every 100 events
    if (
      validated.aggregateType === "visitor" &&
      nextList.length % this.snapshotInterval === 0
    ) {
      const projection = this.replayEngine.replay(
        createInitialVisitorProjection(validated.aggregateId),
        nextList,
        visitorProjectionReducer
      );
      await this.saveSnapshot({
        aggregateId: validated.aggregateId,
        version: nextList.length,
        createdAt: new Date(),
        state: projection as unknown as Record<string, unknown>,
      });
    }
  }

  async loadStream(streamId: string): Promise<BaseEvent[]> {
    return [...(this.streams.get(streamId) ?? [])];
  }

  async loadSince(streamId: string, version: number): Promise<BaseEvent[]> {
    const all = this.streams.get(streamId) ?? [];
    return all.filter((e) => e.version > version);
  }

  async getSnapshot(aggregateId: string): Promise<Snapshot | null> {
    return this.snapshots.get(aggregateId) ?? null;
  }

  async saveSnapshot(snapshot: Snapshot): Promise<void> {
    const validated = SnapshotSchema.parse(snapshot);
    this.snapshots.set(validated.aggregateId, validated);
  }

  listStreams(): EventStream[] {
    return Array.from(this.streamMeta.values());
  }

  /**
   * Synchronous helper for UI/Replay inspection in client runtime.
   */
  appendSync(params: {
    streamId: string;
    aggregateId: string;
    aggregateType: AggregateType;
    eventId: string;
    eventType: string;
    payload: Record<string, unknown>;
    metadata: Record<string, unknown>;
  }): BaseEvent {
    const existing = this.streams.get(params.streamId) ?? [];
    const nextVersion = existing.length + 1;
    const event = BaseEventSchema.parse({
      eventId: params.eventId,
      aggregateId: params.aggregateId,
      aggregateType: params.aggregateType,
      eventType: params.eventType,
      version: nextVersion,
      timestamp: new Date(),
      payload: params.payload,
      metadata: params.metadata,
    });

    this.streams.set(params.streamId, [...existing, event]);
    this.streamMeta.set(params.streamId, {
      streamId: params.streamId,
      aggregateId: params.aggregateId,
      aggregateType: params.aggregateType,
      currentVersion: nextVersion,
    });
    return event;
  }

  replayVisitor(visitorId: string): VisitorProjection {
    const events = this.streams.get(`visitor-${visitorId}`) ?? [];
    return this.replayEngine.replay(
      createInitialVisitorProjection(visitorId),
      events,
      visitorProjectionReducer
    );
  }

  clear(): void {
    this.streams.clear();
    this.streamMeta.clear();
    this.snapshots.clear();
  }
}

export const experienceEventStore = new InMemoryEventStore();
