import {
  DomainEvent,
  EventMetadata,
  EventType,
  validateDomainEvent,
} from "@/contracts";

export type EventHandler = (event: DomainEvent) => void;

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // RFC4122 v4 fallback for environments without crypto.randomUUID
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/* ============================================================
   ADBA EXPERIENCE EVENT BUS
   Decoupled, Zod-validated pub/sub bus with ring-buffer log.
   Motors publish and consume events without direct imports.
   ============================================================ */
export class ExperienceEventBus {
  private readonly handlers = new Map<EventType, Set<EventHandler>>();
  private readonly wildcardHandlers = new Set<EventHandler>();
  private readonly history: DomainEvent[] = [];
  private readonly maxHistory = 80;

  publish(
    type: EventType,
    payload: Record<string, unknown>,
    meta: Omit<EventMetadata, "eventId" | "timestamp"> & {
      eventId?: string;
      timestamp?: Date;
    }
  ): DomainEvent {
    const candidate: DomainEvent = {
      type,
      metadata: {
        eventId: meta.eventId ?? generateUuid(),
        timestamp: meta.timestamp ?? new Date(),
        correlationId: meta.correlationId,
        sessionId: meta.sessionId,
        visitorId: meta.visitorId,
        source: meta.source,
      },
      payload,
    };

    // Strict runtime contract enforcement via Zod
    const validated = validateDomainEvent(candidate);

    this.history.unshift(validated);
    if (this.history.length > this.maxHistory) {
      this.history.length = this.maxHistory;
    }

    const specific = this.handlers.get(validated.type);
    if (specific) {
      for (const fn of specific) {
        try {
          fn(validated);
        } catch (err) {
          console.error(`[EventBus] Handler failed for ${validated.type}:`, err);
        }
      }
    }

    for (const fn of this.wildcardHandlers) {
      try {
        fn(validated);
      } catch (err) {
        console.error(`[EventBus] Wildcard handler failed for ${validated.type}:`, err);
      }
    }

    return validated;
  }

  subscribe(type: EventType, handler: EventHandler): () => void {
    let set = this.handlers.get(type);
    if (!set) {
      set = new Set();
      this.handlers.set(type, set);
    }
    set.add(handler);
    return () => {
      set?.delete(handler);
    };
  }

  subscribeAll(handler: EventHandler): () => void {
    this.wildcardHandlers.add(handler);
    return () => {
      this.wildcardHandlers.delete(handler);
    };
  }

  getHistory(): DomainEvent[] {
    return [...this.history];
  }

  clearHistory(): void {
    this.history.length = 0;
  }
}

export const experienceEventBus = new ExperienceEventBus();
