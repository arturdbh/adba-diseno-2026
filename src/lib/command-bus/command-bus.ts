import {
  CommandRecord,
  CommandSchema,
  CommandType,
} from "@/contracts/commands";

export type CommandHandler = (
  cmd: CommandRecord
) => Promise<Record<string, unknown>> | Record<string, unknown>;

/* ============================================================
   ADBA COMMAND BUS (CQRS)
   Queues, validates via Zod, dispatches to registered handlers,
   and maintains immutable command execution history.
   ============================================================ */
export class ExperienceCommandBus {
  private readonly handlers = new Map<CommandType, CommandHandler>();
  private readonly history: CommandRecord[] = [];
  private readonly maxHistory = 60;

  register(commandType: CommandType, handler: CommandHandler): () => void {
    this.handlers.set(commandType, handler);
    return () => {
      if (this.handlers.get(commandType) === handler) {
        this.handlers.delete(commandType);
      }
    };
  }

  async dispatch(params: {
    commandType: CommandType;
    aggregateId: string;
    payload: Record<string, unknown>;
    priority?: number;
  }): Promise<CommandRecord> {
    const now = new Date();
    const record = CommandSchema.parse({
      id: `cmd-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      commandType: params.commandType,
      aggregateId: params.aggregateId,
      payload: params.payload,
      status: "processing",
      priority: params.priority ?? 100,
      retryCount: 0,
      createdAt: now,
      startedAt: now,
    });

    const handler = this.handlers.get(record.commandType);
    let completed: CommandRecord;

    try {
      const result = handler
        ? await handler(record)
        : { acknowledged: true, mode: "queued_no_handler" };

      completed = {
        ...record,
        status: "completed",
        completedAt: new Date(),
        result,
      };
    } catch (err) {
      completed = {
        ...record,
        status: "failed",
        completedAt: new Date(),
        result: {
          error: err instanceof Error ? err.message : "Command execution error",
        },
      };
    }

    this.history.unshift(completed);
    if (this.history.length > this.maxHistory) {
      this.history.length = this.maxHistory;
    }

    return completed;
  }

  getHistory(): CommandRecord[] {
    return [...this.history];
  }

  clearHistory(): void {
    this.history.length = 0;
  }
}

export const experienceCommandBus = new ExperienceCommandBus();
