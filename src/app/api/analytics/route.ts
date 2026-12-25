import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/security/admin-auth";

type TrafficSource =
  | "facebook"
  | "instagram"
  | "tiktok"
  | "google"
  | "direct"
  | "other";

interface AnalyticsConfig {
  enabled: boolean;
  ga4Id: string;
  metaPixelId: string;
  updatedAt: string | null;
}

interface AnalyticsStats {
  totals: {
    pageViews: number;
    whatsappClicks: number;
    socialClicks: number;
    assistantOpens: number;
    demoViews: number;
    promoClicks: number;
  };
  bySource: Record<TrafficSource, number>;
  bySocial: { facebook: number; instagram: number; tiktok: number };
  byPath: Record<string, number>;
  byDay: Record<string, { views: number; whatsapp: number; social: number }>;
  recentEvents: Array<{
    ts: string;
    type: string;
    path: string;
    source: string;
    label: string;
  }>;
  updatedAt: string;
}

function freshStats(): AnalyticsStats {
  return {
    totals: {
      pageViews: 0,
      whatsappClicks: 0,
      socialClicks: 0,
      assistantOpens: 0,
      demoViews: 0,
      promoClicks: 0,
    },
    bySource: {
      facebook: 0,
      instagram: 0,
      tiktok: 0,
      google: 0,
      direct: 0,
      other: 0,
    },
    bySocial: { facebook: 0, instagram: 0, tiktok: 0 },
    byPath: {},
    byDay: {},
    recentEvents: [],
    updatedAt: new Date().toISOString(),
  };
}

let memoryConfig: AnalyticsConfig = {
  enabled: true,
  ga4Id: "",
  metaPixelId: "",
  updatedAt: null,
};

let memoryStats: AnalyticsStats = freshStats();

function normalizeSource(raw: unknown): TrafficSource {
  const s = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (
    s === "facebook" ||
    s === "instagram" ||
    s === "tiktok" ||
    s === "google" ||
    s === "direct" ||
    s === "other"
  ) {
    return s;
  }
  if (s.includes("fb") || s.includes("facebook")) return "facebook";
  if (s.includes("ig") || s.includes("instagram")) return "instagram";
  if (s.includes("tiktok")) return "tiktok";
  if (s.includes("google")) return "google";
  return s === "" ? "direct" : "other";
}

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode");
  if (mode === "config") {
    return NextResponse.json({ ok: true, config: memoryConfig });
  }
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: "No autorizado. Inicia sesión en /admin." },
      { status: 401 }
    );
  }
  return NextResponse.json({
    ok: true,
    config: memoryConfig,
    stats: memoryStats,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const type = typeof body.type === "string" ? body.type.trim() : "";
    const allowed = new Set([
      "page_view",
      "whatsapp_click",
      "social_click",
      "assistant_open",
      "demo_view",
      "promo_click",
    ]);
    if (!allowed.has(type)) {
      return NextResponse.json(
        { ok: false, error: "invalid_event_type" },
        { status: 400 }
      );
    }
    if (!memoryConfig.enabled) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const rawPath = typeof body.path === "string" ? body.path.trim() : "/";
    const path = (rawPath.startsWith("/") ? rawPath : `/${rawPath}`).slice(0, 80);
    if (path.startsWith("/admin")) {
      return NextResponse.json({ ok: true, ignored: true });
    }
    const source = normalizeSource(body.source);
    const label =
      typeof body.label === "string" ? body.label.trim().slice(0, 80) : "";
    const day = new Date(Date.now() - 6 * 3600 * 1000)
      .toISOString()
      .slice(0, 10);

    if (!memoryStats.byDay[day]) {
      memoryStats.byDay[day] = { views: 0, whatsapp: 0, social: 0 };
    }

    if (type === "page_view") {
      memoryStats.totals.pageViews += 1;
      memoryStats.bySource[source] += 1;
      memoryStats.byPath[path] = (memoryStats.byPath[path] ?? 0) + 1;
      memoryStats.byDay[day].views += 1;
      if (path.startsWith("/demos/")) memoryStats.totals.demoViews += 1;
      if (path === "/w" || path === "/w/") {
        memoryStats.totals.whatsappClicks += 1;
        memoryStats.byDay[day].whatsapp += 1;
      }
    } else if (type === "whatsapp_click") {
      memoryStats.totals.whatsappClicks += 1;
      memoryStats.byDay[day].whatsapp += 1;
    } else if (type === "social_click") {
      memoryStats.totals.socialClicks += 1;
      memoryStats.byDay[day].social += 1;
      const net = label.toLowerCase();
      if (net === "facebook" || net === "instagram" || net === "tiktok") {
        memoryStats.bySocial[net] += 1;
      }
    } else if (type === "assistant_open") {
      memoryStats.totals.assistantOpens += 1;
    } else if (type === "demo_view") {
      memoryStats.totals.demoViews += 1;
    } else if (type === "promo_click") {
      memoryStats.totals.promoClicks += 1;
    }

    memoryStats.recentEvents = [
      { ts: new Date().toISOString(), type, path, source, label },
      ...memoryStats.recentEvents,
    ].slice(0, 20);
    memoryStats.updatedAt = new Date().toISOString();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: "No autorizado. Inicia sesión en /admin." },
      { status: 401 }
    );
  }
  const body = (await request.json()) as Record<string, unknown>;
  if (body.action === "reset_stats") {
    memoryStats = freshStats();
    return NextResponse.json({ ok: true, stats: memoryStats });
  }

  if (typeof body.enabled === "boolean") {
    memoryConfig.enabled = body.enabled;
  }
  if (typeof body.ga4Id === "string") {
    const ga4 = body.ga4Id.trim().toUpperCase();
    if (ga4 !== "" && !/^G-[A-Z0-9]{6,16}$/.test(ga4)) {
      return NextResponse.json(
        {
          error:
            "ID de Google Analytics 4 inválido (formato esperado: G-XXXXXXXXXX).",
        },
        { status: 400 }
      );
    }
    memoryConfig.ga4Id = ga4;
  }
  if (typeof body.metaPixelId === "string") {
    const px = body.metaPixelId.trim();
    if (px !== "" && !/^\d{8,20}$/.test(px)) {
      return NextResponse.json(
        { error: "Meta Pixel ID inválido (solo números, 8 a 20 dígitos)." },
        { status: 400 }
      );
    }
    memoryConfig.metaPixelId = px;
  }
  memoryConfig.updatedAt = new Date().toISOString();

  return NextResponse.json({
    ok: true,
    config: memoryConfig,
    stats: memoryStats,
  });
}

export const PATCH = PUT;
