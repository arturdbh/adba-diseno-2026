import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/security/admin-auth";

const CONTENT_FILE = path.join(process.cwd(), "data", "site-content.json");

interface StoredContent {
  updatedAt: string | null;
  texts: Record<string, string>;
}

let memoryContent: StoredContent = { updatedAt: null, texts: {} };

function readContent(): StoredContent {
  try {
    if (fs.existsSync(CONTENT_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(CONTENT_FILE, "utf8")
      ) as Partial<StoredContent>;
      if (parsed && typeof parsed.texts === "object" && parsed.texts) {
        memoryContent = {
          updatedAt: parsed.updatedAt ?? null,
          texts: parsed.texts,
        };
        return memoryContent;
      }
    }
  } catch {
    // fallback to memory
  }
  return memoryContent;
}

function writeContent(next: StoredContent): void {
  memoryContent = next;
  try {
    const dir = path.dirname(CONTENT_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // memory mirror already updated
  }
}

export async function GET() {
  const data = readContent();
  return NextResponse.json({
    ok: true,
    texts: data.texts,
    updatedAt: data.updatedAt,
  });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: "No autorizado. Inicia sesión en /admin." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      resetAll?: boolean;
      key?: string;
      value?: string | null;
      texts?: Record<string, string | null>;
      mode?: "merge" | "replace";
    };

    const current = readContent();
    let texts: Record<string, string> = { ...current.texts };

    if (body.resetAll) {
      texts = {};
    } else if (typeof body.key === "string" && body.key.trim()) {
      const k = body.key.trim().slice(0, 120);
      if (!body.value) delete texts[k];
      else texts[k] = body.value;
    } else if (body.texts && typeof body.texts === "object") {
      if (body.mode === "replace") texts = {};
      for (const [k, v] of Object.entries(body.texts)) {
        if (!k || k.length > 120) continue;
        if (!v) delete texts[k];
        else if (typeof v === "string") texts[k] = v;
      }
    }

    const updatedAt = new Date().toISOString();
    writeContent({ updatedAt, texts });

    return NextResponse.json({
      ok: true,
      texts,
      count: Object.keys(texts).length,
      updatedAt,
    });
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }
}

export const PATCH = POST;
