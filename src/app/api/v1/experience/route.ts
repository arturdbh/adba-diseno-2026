import { NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/api/v1-envelope";
import { executeBuildExperiencePipeline } from "@/lib/director/build-experience-pipeline";
import { ensureSystemBootstrapped } from "@/lib/runtime/boot-sequence";

export async function GET(req: NextRequest) {
  try {
    const boot = ensureSystemBootstrapped();
    const { searchParams } = new URL(req.url);
    const visitorId = searchParams.get("visitorId") ?? "visitor-anon-v1";
    const sessionId = searchParams.get("sessionId") ?? `sess-${Date.now().toString(36)}`;
    const source = searchParams.get("source") ?? "direct";
    const device = searchParams.get("device") ?? "desktop";

    const experiencePackage = executeBuildExperiencePipeline({
      visitorId,
      sessionId,
      source,
      device,
    });

    return apiOk(
      { experiencePackage },
      { bootReady: boot.ready, cacheWarm: boot.caches.worldCacheWarm }
    );
  } catch (err) {
    return apiError(
      "EXPERIENCE_BUILD_FAILED",
      err instanceof Error ? err.message : "Could not build experience",
      400
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const boot = ensureSystemBootstrapped();
    const body = await req.json();
    const experiencePackage = executeBuildExperiencePipeline(body);
    return apiOk(
      { experiencePackage },
      { bootReady: boot.ready, cacheWarm: boot.caches.worldCacheWarm }
    );
  } catch (err) {
    return apiError(
      "INVALID_EXPERIENCE_REQUEST",
      err instanceof Error ? err.message : "Invalid request payload",
      400
    );
  }
}
