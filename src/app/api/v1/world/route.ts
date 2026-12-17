import { NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/api/v1-envelope";
import {
  ensureSystemBootstrapped,
  serverCaches,
} from "@/lib/runtime/boot-sequence";
import {
  getWorldSnapshots,
  getWorldState,
  updateWorldState,
} from "@/lib/runtime/world-state-store";
import { isAdminRequest } from "@/lib/security/admin-auth";
import {
  hasPermission,
  recordAuditLog,
  resolveRequestRole,
} from "@/lib/security/security-guard";

export async function GET() {
  ensureSystemBootstrapped();
  return apiOk({
    world: getWorldState(),
    snapshotsCount: getWorldSnapshots().length,
  });
}

export async function PATCH(req: NextRequest) {
  const authed = isAdminRequest(req);
  const role = resolveRequestRole(req.headers.get("x-adba-role"), authed);
  if (!authed || !hasPermission(role, "WORLD_UPDATE")) {
    return apiError(
      "UNAUTHORIZED_ADMIN_REQUIRED",
      "Autenticación de administrador requerida para modificar World State.",
      401
    );
  }

  try {
    const beforeState = getWorldState();
    const body = await req.json();
    const { note, ...patch } = body ?? {};
    const updated = updateWorldState(patch, note ?? "PATCH /api/v1/world");
    serverCaches.invalidateWorld();

    const audit = recordAuditLog({
      actorRole: role,
      entityType: "world_state",
      entityId: "1",
      action: "UPDATE_WORLD_STATE",
      beforeState,
      afterState: updated,
    });

    return apiOk(
      { world: updated, auditId: audit.id },
      {
        actorRole: role,
        cacheInvalidated: true,
        snapshotsCount: getWorldSnapshots().length,
      }
    );
  } catch (err) {
    return apiError(
      "INVALID_WORLD_PATCH",
      err instanceof Error ? err.message : "Could not update world state",
      400
    );
  }
}
