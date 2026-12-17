import { NextRequest, NextResponse } from "next/server";
import {
  getWorldSnapshots,
  getWorldState,
  rollbackWorldState,
  updateWorldState,
} from "@/lib/runtime/world-state-store";
import { isAdminRequest } from "@/lib/security/admin-auth";
import { recordAuditLog } from "@/lib/security/security-guard";

export async function GET() {
  return NextResponse.json({
    worldState: getWorldState(),
    snapshots: getWorldSnapshots(),
  });
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: "No autorizado. Se requiere sesión de administrador." },
      { status: 401 }
    );
  }

  try {
    const beforeState = getWorldState();
    const body = await req.json();
    const { note, ...patch } = body ?? {};
    const updated = updateWorldState(patch, note);
    recordAuditLog({
      actorRole: "SUPER_ADMIN",
      entityType: "world_state",
      entityId: "1",
      action: "PATCH_WORLD_STATE",
      beforeState,
      afterState: updated,
    });
    return NextResponse.json({
      worldState: updated,
      snapshots: getWorldSnapshots(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Invalid WorldState payload",
        details: err instanceof Error ? err.message : "Validation failed",
      },
      { status: 400 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: "No autorizado. Se requiere sesión de administrador." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    if (body?.action === "rollback" && typeof body.snapshotId === "number") {
      const rolled = rollbackWorldState(body.snapshotId);
      if (!rolled) {
        return NextResponse.json(
          { error: "Snapshot not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({
        worldState: rolled,
        snapshots: getWorldSnapshots(),
      });
    }
    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bad request" },
      { status: 400 }
    );
  }
}
