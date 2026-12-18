import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";

/* ============================================================
   ADMIN SESSION AUTHENTICATION — ZERO HARDCODED SECRETS
   - Fail-closed: NEVER falls back to a hardcoded password.
   - Requires ADBA_ADMIN_PASSWORD env var OR data/admin-auth.json.
   - Independent random HMAC secret stored in ADBA_SESSION_SECRET
     or data/session-secret.key (NEVER derived from password).
   - Accepts ONLY signed session tokens (never cleartext password).
   ============================================================ */

export const ADMIN_COOKIE_NAME = "adba_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const DATA_DIR = path.join(process.cwd(), "data");
const AUTH_DATA_FILE = path.join(DATA_DIR, "admin-auth.json");
const SECRET_KEY_FILE = path.join(DATA_DIR, "session-secret.key");

interface StoredAdminAuth {
  salt: string;
  hash: string;
  sessionSecret: string;
  updatedAt: string;
}

let memoryAuthCache: StoredAdminAuth | null = null;
let memoryRandomSecret: string | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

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
    // fallback to cache
  }
  return memoryAuthCache;
}

function writeStoredAuth(record: StoredAdminAuth): boolean {
  memoryAuthCache = record;
  try {
    ensureDataDir();
    fs.writeFileSync(AUTH_DATA_FILE, JSON.stringify(record, null, 2), "utf8");
    fs.writeFileSync(SECRET_KEY_FILE, record.sessionSecret, "utf8");
    return true;
  } catch {
    return false;
  }
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function getEnvPassword(): string | null {
  const envPass = process.env.ADBA_ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length >= 8) return envPass;
  return null;
}

export function getAdminPasswordStatus(): {
  configured: boolean;
  isCustomPassword: boolean;
  updatedAt: string | null;
} {
  const stored = readStoredAuth();
  const configured = Boolean(stored || getEnvPassword());
  return {
    configured,
    isCustomPassword: Boolean(stored),
    updatedAt: stored?.updatedAt ?? null,
  };
}

function getSigningSecret(): string {
  const stored = readStoredAuth();
  if (stored?.sessionSecret) {
    return `adba-hmac-v3:${stored.sessionSecret}`;
  }
  const envSecret = process.env.ADBA_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return `adba-hmac-v3:${envSecret}`;
  }
  try {
    if (fs.existsSync(SECRET_KEY_FILE)) {
      const fileSecret = fs.readFileSync(SECRET_KEY_FILE, "utf8").trim();
      if (fileSecret.length >= 32) {
        return `adba-hmac-v3:${fileSecret}`;
      }
    }
    ensureDataDir();
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(SECRET_KEY_FILE, generated, "utf8");
    memoryRandomSecret = generated;
    return `adba-hmac-v3:${generated}`;
  } catch {
    if (!memoryRandomSecret) {
      memoryRandomSecret = crypto.randomBytes(32).toString("hex");
    }
    return `adba-hmac-v3:${memoryRandomSecret}`;
  }
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(candidate: string): boolean {
  if (!candidate || candidate.length > 128) return false;
  const stored = readStoredAuth();
  if (stored) {
    const candidateHash = hashPasswordScrypt(candidate, stored.salt);
    return safeEqual(candidateHash, stored.hash);
  }
  const envPass = getEnvPassword();
  if (envPass) {
    return safeEqual(candidate, envPass);
  }
  return false;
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
  if (trimmed.length < 8) {
    return {
      ok: false,
      error: "La nueva contraseña debe tener al menos 8 caracteres.",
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
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expStr, nonce, providedSig] = parts;
  const exp = Number(expStr);
  if (
    !Number.isFinite(exp) ||
    exp < Math.floor(Date.now() / 1000) ||
    nonce.length < 16
  ) {
    return false;
  }

  // Only resolve/create the signing secret after basic token shape checks,
  // so junk cookies cannot trigger secret-file creation.
  const secret = getSigningSecret();
  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return safeEqual(providedSig, expectedSig);
}

/**
 * Checks whether an incoming API request carries a valid signed session token
 * (cookie or Bearer session token). Never accepts cleartext password.
 */
export function isAdminRequest(req: NextRequest): boolean {
  const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (verifyAdminSessionToken(cookieToken)) return true;

  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (verifyAdminSessionToken(bearer)) return true;
  }

  return false;
}

export function getClientIp(req: NextRequest): string {
  // Never trust client-supplied forwarding headers unless the deployment
  // explicitly declares a trusted reverse proxy.
  if (process.env.ADBA_TRUST_PROXY === "1") {
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
    const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (fwd) return fwd;
  }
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
