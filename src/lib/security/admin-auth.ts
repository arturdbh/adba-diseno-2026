import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";

/* ============================================================
   ADMIN SESSION AUTHENTICATION — HMAC-SHA256 + SCRYPT PASSWORD
   - Contraseña inicial: process.env.ADBA_ADMIN_PASSWORD || "Adba2026"
   - Permite cambiar contraseña desde /admin guardando hash salted
     (scrypt) en data/admin-auth.json (ideal para Hostinger Node.js).
   - Al cambiar contraseña rota el secreto de firma e invalida
     sesiones anteriores automáticamente.
   ============================================================ */

export const ADMIN_COOKIE_NAME = "adba_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const DEFAULT_INITIAL_PASSWORD = "Adba2026";
const AUTH_DATA_FILE = path.join(process.cwd(), "data", "admin-auth.json");

interface StoredAdminAuth {
  salt: string;
  hash: string;
  sessionSecret: string;
  updatedAt: string;
}

let memoryAuthCache: StoredAdminAuth | null = null;

function readStoredAuth(): StoredAdminAuth | null {
  try {
    if (fs.existsSync(AUTH_DATA_FILE)) {
      const raw = fs.readFileSync(AUTH_DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
      if (parsed.salt && parsed.hash && parsed.sessionSecret) {
        memoryAuthCache = {
          salt: parsed.salt,
          hash: parsed.hash,
          sessionSecret: parsed.sessionSecret,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
        return memoryAuthCache;
      }
    }
  } catch {
    // Fall back to memory cache or default password
  }
  return memoryAuthCache;
}

function writeStoredAuth(record: StoredAdminAuth): boolean {
  memoryAuthCache = record;
  try {
    const dir = path.dirname(AUTH_DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(AUTH_DATA_FILE, JSON.stringify(record, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function getFallbackPassword(): string {
  const envPass = process.env.ADBA_ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length >= 6) return envPass;
  return DEFAULT_INITIAL_PASSWORD;
}

export function getAdminPasswordStatus(): {
  configured: boolean;
  isCustomPassword: boolean;
  updatedAt: string | null;
} {
  const stored = readStoredAuth();
  return {
    configured: true,
    isCustomPassword: Boolean(stored),
    updatedAt: stored?.updatedAt ?? null,
  };
}

function getSigningSecret(): string {
  const stored = readStoredAuth();
  if (stored?.sessionSecret) {
    return `adba-hmac-v2:${stored.sessionSecret}`;
  }
  const secret = process.env.ADBA_SESSION_SECRET?.trim() || getFallbackPassword();
  return `adba-hmac-v1:${secret}`;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(candidate: string): boolean {
  if (!candidate) return false;
  const stored = readStoredAuth();
  if (stored) {
    const candidateHash = hashPasswordScrypt(candidate, stored.salt);
    return safeEqual(candidateHash, stored.hash);
  }
  return safeEqual(candidate, getFallbackPassword());
}

export function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): {
  ok: boolean;
  error?: string;
  persistedToDisk?: boolean;
  newToken?: string;
} {
  if (!verifyAdminPassword(currentPassword)) {
    return { ok: false, error: "La contraseña actual es incorrecta." };
  }
  const trimmed = newPassword.trim();
  if (trimmed.length < 6) {
    return {
      ok: false,
      error: "La nueva contraseña debe tener al menos 6 caracteres.",
    };
  }
  if (trimmed.length > 128) {
    return {
      ok: false,
      error: "La nueva contraseña no puede exceder 128 caracteres.",
    };
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPasswordScrypt(trimmed, salt);
  const sessionSecret = crypto.randomBytes(32).toString("hex");
  const record: StoredAdminAuth = {
    salt,
    hash,
    sessionSecret,
    updatedAt: new Date().toISOString(),
  };

  const persistedToDisk = writeStoredAuth(record);
  const newToken = createAdminSessionToken();
  return { ok: true, persistedToDisk, newToken };
}

export function createAdminSessionToken(): string {
  const secret = getSigningSecret();
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getSigningSecret();

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expStr, nonce, providedSig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return safeEqual(providedSig, expectedSig);
}

/**
 * Checks whether an incoming API request carries a valid signed admin cookie
 * OR a valid Authorization: Bearer <password> header.
 */
export function isAdminRequest(req: NextRequest): boolean {
  const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (verifyAdminSessionToken(cookieToken)) return true;

  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (verifyAdminPassword(bearer)) return true;
  }

  return false;
}

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || "unknown";
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local";
}

export function buildAdminCookieHeader(token: string, req?: NextRequest): string {
  const isHttps =
    req?.headers.get("x-forwarded-proto") === "https" ||
    req?.nextUrl.protocol === "https:";
  const parts = [
    `${ADMIN_COOKIE_NAME}=${token}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearAdminCookieHeader(): string {
  return `${ADMIN_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}
