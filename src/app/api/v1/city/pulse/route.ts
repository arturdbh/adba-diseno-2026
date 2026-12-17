import { NextResponse } from "next/server";
import { getAutonomousCityPulse } from "@/lib/city/activity-director";
import { SeasonEventId } from "@/lib/experience-os/types";
import { getWorldState } from "@/lib/runtime/world-state-store";

/* ============================================================
   GET /api/v1/city/pulse — ACTIVITY DIRECTOR DAILY PULSE API
   Devuelve el pulso autónomo de ADBA City (Pulso Global Semanal,
   Clima Narrativo, Proyecto del Día, Historias por Estado y Ruta).
   Listo para sincronización diaria (00:00) y Control Center.
   ============================================================ */

const VALID_SEASONS: SeasonEventId[] = [
  "normal",
  "buen_fin",
  "navidad",
  "aniversario",
  "lanzamiento_web",
];

export async function GET() {
  const world = getWorldState();
  const seasonId: SeasonEventId = VALID_SEASONS.includes(
    world.season as SeasonEventId
  )
    ? (world.season as SeasonEventId)
    : "normal";

  const pulse = getAutonomousCityPulse(seasonId);

  return NextResponse.json({
    ok: true,
    city: "ADBA City (adbadiseno.com)",
    worldSeason: world.season,
    ...pulse,
  });
}
