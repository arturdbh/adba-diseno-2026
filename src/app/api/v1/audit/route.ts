import { NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/api/v1-envelope";
import { isAdminRequest } from "@/lib/security/admin-auth";
import {
  getAuditLogs,
  hasPermission,
  resolveRequestRole,
} from "@/lib/security/security-guard";

export async function GET(req: NextRequest) {
  const authed = isAdminRequest(req);
  const role = resolveRequestRole(req.headers.get("x-adba-role"), authed);
  if (!authed || !hasPermission(role, "AUDIT_READ")) {
    return apiError(
      "UNAUTHORIZED_ADMIN_REQUIRED",
      "Se requiere sesión de administrador para consultar registros de auditoría.",
      401
    );
  }

  return apiOk({
    logs: getAuditLogs(50),
  });
}
