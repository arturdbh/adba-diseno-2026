import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  DEFAULT_PRICE_CATALOG,
  parseRawPriceList,
  PriceItem,
} from "@/lib/runtime/price-catalog";
import { getClientIp, isAdminRequest } from "@/lib/security/admin-auth";
import { checkRateLimit, recordAuditLog } from "@/lib/security/security-guard";

const DATA_FILE = path.join(process.cwd(), "data", "adba-prices.json");
const MAX_RAW_CHARS = 50_000;
const MAX_ITEMS = 500;

// In-memory fallback for serverless read-only filesystems (e.g., Vercel without external KV/DB)
let memoryFallbackItems: PriceItem[] | null = null;

async function readFromUpstash(): Promise<PriceItem[] | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(`${url}/get/adba:price_catalog`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = (await res.json()) as { result?: string };
    if (!data.result) return null;
    const parsed = JSON.parse(data.result);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

async function writeToUpstash(items: PriceItem[]): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return false;
  try {
    const res = await fetch(`${url}/set/adba:price_catalog`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify(items)),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function readPriceCatalogServer(): Promise<PriceItem[]> {
  const remote = await readFromUpstash();
  if (remote) return remote;
  if (memoryFallbackItems) return memoryFallbackItems;

  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as PriceItem[];
    }
    return DEFAULT_PRICE_CATALOG;
  } catch {
    return DEFAULT_PRICE_CATALOG;
  }
}

async function writePriceCatalogServer(
  items: PriceItem[]
): Promise<{ storage: "upstash" | "disk" | "memory" }> {
  memoryFallbackItems = items;

  if (await writeToUpstash(items)) {
    return { storage: "upstash" };
  }

  try {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
    return { storage: "disk" };
  } catch {
    // Gracefully handle read-only serverless FS (EROFS) without crashing with 500
    return { storage: "memory" };
  }
}

export async function GET() {
  const items = await readPriceCatalogServer();
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: "No autorizado. Inicia sesión como administrador en /admin." },
      { status: 401 }
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`prices-write:${ip}`, "publicApi");
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Límite de solicitudes excedido." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      items?: PriceItem[];
      rawText?: string;
      mode?: "replace" | "append";
    };

    let nextItems: PriceItem[];

    if (typeof body.rawText === "string" && body.rawText.trim()) {
      if (body.rawText.length > MAX_RAW_CHARS) {
        return NextResponse.json(
          { error: "La lista excede el límite máximo permitido (50 KB)." },
          { status: 413 }
        );
      }
      const parsed = parseRawPriceList(body.rawText);
      if (body.mode === "append") {
        const existing = await readPriceCatalogServer();
        nextItems = [...existing, ...parsed].slice(0, MAX_ITEMS);
      } else {
        nextItems =
          parsed.length > 0 ? parsed.slice(0, MAX_ITEMS) : DEFAULT_PRICE_CATALOG;
      }
    } else if (Array.isArray(body.items)) {
      nextItems = body.items.slice(0, MAX_ITEMS);
    } else {
      return NextResponse.json(
        { error: "Envía 'rawText' o 'items' para guardar la lista de precios." },
        { status: 400 }
      );
    }

    const { storage } = await writePriceCatalogServer(nextItems);

    recordAuditLog({
      actorRole: "SUPER_ADMIN",
      entityType: "price_catalog",
      entityId: "main",
      action: "UPDATE_PRICES",
      afterState: { count: nextItems.length, storage },
    });

    return NextResponse.json({
      ok: true,
      storage,
      items: nextItems,
      warning:
        storage === "memory"
          ? "Guardado en memoria temporal. Configura UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN para persistencia permanente en Vercel."
          : undefined,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error guardando precios" },
      { status: 500 }
    );
  }
}
