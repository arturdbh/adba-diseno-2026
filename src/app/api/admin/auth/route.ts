import { NextRequest, NextResponse } from "next/server";
import {
  buildAdminCookieHeader,
  buildClearAdminCookieHeader,
  changeAdminPassword,
  createAdminSessionToken,
  getAdminPasswordStatus,
  getClientIp,
  isAdminRequest,
  verifyAdminPassword,
} from "@/lib/security/admin-auth";
import { checkRateLimit, recordAuditLog } from "@/lib/security/security-guard";

export async function GET(req: NextRequest) {
  const status = getAdminPasswordStatus();
  return NextResponse.json({
    authenticated: isAdminRequest(req),
    configured: status.configured,
    isCustomPassword: status.isCustomPassword,
    updatedAt: status.updatedAt,
  });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  // Global cap prevents brute force even when a client spoofs its IP.
  const globalRate = checkRateLimit("admin-login:global", "adminGlobal");
  if (!globalRate.allowed) {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera un minuto antes de reintentar." },
      { status: 429 }
    );
  }
  const rate = checkRateLimit(`admin-login:${ip}`, "landingFactory"); // max 5 attempts/min
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera un minuto antes de reintentar." },
      { status: 429 }
    );
  }

  try {
    if (!getAdminPasswordStatus().configured) {
      return NextResponse.json(
        {
          error:
            "Contraseña de administrador no configurada (define ADBA_ADMIN_PASSWORD en el servidor).",
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { password?: string };
    const password = typeof body.password === "string" ? body.password : "";

    if (!verifyAdminPassword(password)) {
      recordAuditLog({
        actorRole: "VIEWER",
        entityType: "auth",
        entityId: ip,
        action: "ADMIN_LOGIN_FAILED",
      });
      return NextResponse.json(
        { error: "Contraseña incorrecta." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    recordAuditLog({
      actorRole: "SUPER_ADMIN",
      entityType: "auth",
      entityId: ip,
      action: "ADMIN_LOGIN_SUCCESS",
    });

    const res = NextResponse.json({ ok: true, authenticated: true });
    res.headers.set("Set-Cookie", buildAdminCookieHeader(token, req));
    return res;
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: "No autorizado. Inicia sesión primero." },
      { status: 401 }
    );
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(`admin-pw-change:${ip}`, "landingFactory");
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Demasiados intentos. Intenta en un minuto." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    const result = changeAdminPassword(currentPassword, newPassword);
    if (!result.ok || !result.newToken) {
      return NextResponse.json(
        { error: result.error || "No se pudo actualizar la contraseña." },
        { status: 400 }
      );
    }

    recordAuditLog({
      actorRole: "SUPER_ADMIN",
      entityType: "auth",
      entityId: ip,
      action: "ADMIN_PASSWORD_CHANGED",
    });

    const res = NextResponse.json({
      ok: true,
      persistedToDisk: result.persistedToDisk,
      message: "Contraseña actualizada correctamente.",
    });
    res.headers.set("Set-Cookie", buildAdminCookieHeader(result.newToken, req));
    return res;
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.headers.set("Set-Cookie", buildClearAdminCookieHeader());
  return res;
}
