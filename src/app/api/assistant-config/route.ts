import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import {
  AssistantConfig,
  DEFAULT_ASSISTANT_CONFIG,
} from "@/lib/runtime/assistant-config";
import { isAdminRequest } from "@/lib/security/admin-auth";

const CONFIG_FILE = path.join(process.cwd(), "data", "assistant-config.json");
let memoryConfig: AssistantConfig = DEFAULT_ASSISTANT_CONFIG;

function readConfig(): AssistantConfig {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(CONFIG_FILE, "utf8")
      ) as Partial<AssistantConfig>;
      memoryConfig = { ...DEFAULT_ASSISTANT_CONFIG, ...parsed };
      return memoryConfig;
    }
  } catch {
    // fallback
  }
  return memoryConfig;
}

function writeConfig(next: AssistantConfig): void {
  memoryConfig = next;
  try {
    const dir = path.dirname(CONFIG_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // memory mirror already set
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, config: readConfig() });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { config?: Partial<AssistantConfig> };
    const incoming = body.config ?? (body as Partial<AssistantConfig>);
    const next: AssistantConfig = {
      ...readConfig(),
      ...incoming,
    };
    writeConfig(next);
    return NextResponse.json({ ok: true, config: next });
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }
}

export const PATCH = POST;
