import { WorldState, WorldStateSchema } from "@/contracts";

/* ============================================================
   GLOBAL WORLD STATE STORE (experience_world_state)
   Backend source of truth for ADBA Control Center + Frontend.
   Includes immutable World Snapshots for instant rollback.
   ============================================================ */

export interface WorldSnapshotRecord {
  id: number;
  state: WorldState;
  createdAt: string;
  note: string;
}

const DEFAULT_WORLD_STATE: WorldState = WorldStateSchema.parse({
  id: 1,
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
    ctaText: "Cotizar ahora",
    ctaTarget: "#servicios-directos",
    startsAt: new Date("2026-12-25T00:00:00Z"),
    endsAt: new Date("2027-01-31T23:59:59Z"),
  },
  dreamEventActive: false,
  maintenanceMode: false,
  updatedAt: new Date(),
});

// Process-scoped singleton store (ready to swap for Supabase repository without changing contracts)
let currentWorldState: WorldState = DEFAULT_WORLD_STATE;
let snapshotSeq = 1;
const worldSnapshots: WorldSnapshotRecord[] = [
  {
    id: snapshotSeq++,
    state: DEFAULT_WORLD_STATE,
    createdAt: new Date().toISOString(),
    note: "Estado inicial del mundo ADBA",
  },
];

export function getWorldState(): WorldState {
  return currentWorldState;
}

export function getWorldSnapshots(): WorldSnapshotRecord[] {
  return [...worldSnapshots];
}

export function updateWorldState(
  patch: Partial<WorldState>,
  note = "Actualización desde Control Center"
): WorldState {
  const merged = WorldStateSchema.parse({
    ...currentWorldState,
    ...patch,
    monthlyOffer: patch.monthlyOffer
      ? { ...currentWorldState.monthlyOffer, ...patch.monthlyOffer }
      : currentWorldState.monthlyOffer,
    updatedAt: new Date(),
  });

  currentWorldState = merged;
  worldSnapshots.unshift({
    id: snapshotSeq++,
    state: merged,
    createdAt: new Date().toISOString(),
    note,
  });
  if (worldSnapshots.length > 25) {
    worldSnapshots.length = 25;
  }

  return currentWorldState;
}

export function rollbackWorldState(snapshotId: number): WorldState | null {
  const found = worldSnapshots.find((s) => s.id === snapshotId);
  if (!found) return null;
  return updateWorldState(found.state, `Rollback a snapshot #${snapshotId}`);
}
