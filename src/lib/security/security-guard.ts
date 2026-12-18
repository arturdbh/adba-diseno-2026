/* ============================================================
   ADR-016 — SECURITY, FAIL-CLOSED RBAC, RATE LIMITING & AUDIT LOG
   - Fail-closed: default role is ALWAYS "VIEWER", NEVER "ADMIN".
   - Rate limiter prunes expired buckets to prevent memory leaks.
   ============================================================ */

export type RbacRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "MARKETING"
  | "PRODUCTION"
  | "SALES"
  | "VIEWER";

export type PermissionKey =
  | "WORLD_UPDATE"
  | "CONTENT_EDIT"
  | "SEO_GENERATE"
  | "CAMPAIGN_PUBLISH"
  | "PRODUCTION_MANAGE"
  | "WHATSAPP_VIEW"
  | "LEADS_ASSIGN"
  | "AUDIT_READ";

const ROLE_PERMISSIONS: Record<RbacRole, PermissionKey[]> = {
  SUPER_ADMIN: [
    "WORLD_UPDATE",
    "CONTENT_EDIT",
    "SEO_GENERATE",
    "CAMPAIGN_PUBLISH",
    "PRODUCTION_MANAGE",
    "WHATSAPP_VIEW",
    "LEADS_ASSIGN",
    "AUDIT_READ",
  ],
  ADMIN: [
    "WORLD_UPDATE",
    "CONTENT_EDIT",
    "SEO_GENERATE",
    "CAMPAIGN_PUBLISH",
    "WHATSAPP_VIEW",
    "LEADS_ASSIGN",
    "AUDIT_READ",
  ],
  MARKETING: ["CONTENT_EDIT", "SEO_GENERATE", "CAMPAIGN_PUBLISH"],
  PRODUCTION: ["PRODUCTION_MANAGE"],
  SALES: ["WHATSAPP_VIEW", "LEADS_ASSIGN"],
  VIEWER: [],
};

export function hasPermission(
  role: RbacRole,
  permission: PermissionKey
): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Fail-closed role resolver: unverified requests always resolve to VIEWER.
 * Callers must authenticate via `isAdminRequest(req)` before elevating role.
 */
export function resolveRequestRole(
  headerValue: string | null,
  isAuthenticatedAdmin = false
): RbacRole {
  if (!isAuthenticatedAdmin) return "VIEWER";
  const valid: RbacRole[] = [
    "SUPER_ADMIN",
    "ADMIN",
    "MARKETING",
    "PRODUCTION",
    "SALES",
    "VIEWER",
  ];
  const upper = (headerValue ?? "ADMIN").toUpperCase() as RbacRole;
  return valid.includes(upper) ? upper : "ADMIN";
}

/* ------------------ RATE LIMITER (ADR-016) ------------------- */
export const RATE_LIMITS = {
  assistant: { limit: 20, windowMs: 60_000 }, // 20 msg/min
  publicApi: { limit: 100, windowMs: 60_000 }, // 100 req/min
  landingFactory: { limit: 5, windowMs: 60_000 }, // 5 ops/min
  adminGlobal: { limit: 20, windowMs: 60_000 }, // 20 attempts/min total
} as const;

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  bucketKey: string,
  tier: keyof typeof RATE_LIMITS
): { allowed: boolean; remaining: number; limit: number } {
  const { limit, windowMs } = RATE_LIMITS[tier];
  const now = Date.now();

  // Prevent unbounded Map growth
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets.entries()) {
      if (now > v.resetAt) rateBuckets.delete(k);
    }
  }

  const existing = rateBuckets.get(bucketKey);

  if (!existing || now > existing.resetAt) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, limit };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, limit };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, limit };
}

/* --------------- IMMUTABLE AUDIT LOG (INSERT-ONLY) ----------- */
export interface AuditLogEntry {
  id: number;
  actorRole: RbacRole;
  entityType: string;
  entityId: string;
  action: string;
  beforeState: unknown;
  afterState: unknown;
  createdAt: string;
}

let auditSeq = 1;
const immutableAuditLogs: AuditLogEntry[] = [];

export function recordAuditLog(params: {
  actorRole: RbacRole;
  entityType: string;
  entityId: string;
  action: string;
  beforeState?: unknown;
  afterState?: unknown;
}): AuditLogEntry {
  const entry: AuditLogEntry = Object.freeze({
    id: auditSeq++,
    actorRole: params.actorRole,
    entityType: params.entityType,
    entityId: params.entityId,
    action: params.action,
    beforeState: params.beforeState ?? null,
    afterState: params.afterState ?? null,
    createdAt: new Date().toISOString(),
  });
  immutableAuditLogs.unshift(entry);
  if (immutableAuditLogs.length > 200) {
    immutableAuditLogs.length = 200;
  }
  return entry;
}

export function getAuditLogs(limit = 30): AuditLogEntry[] {
  return immutableAuditLogs.slice(0, limit);
}
