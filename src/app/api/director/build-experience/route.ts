import { NextRequest, NextResponse } from "next/server";
import {
  executeBuildExperiencePipeline,
  runStrategicRuntimeCycle,
} from "@/lib/director/build-experience-pipeline";

export async function GET() {
  const samplePackage = executeBuildExperiencePipeline({
    visitorId: "visitor-preview-01",
    sessionId: "session-preview-01",
    source: "instagram",
    device: "desktop",
  });
  const cycle = runStrategicRuntimeCycle();

  return NextResponse.json({
    endpoint: "POST /api/director/build-experience",
    samplePackage,
    runtimeCycle: cycle,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const experiencePackage = executeBuildExperiencePipeline(body);
    return NextResponse.json(experiencePackage, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Invalid BuildExperienceRequest",
        details: err instanceof Error ? err.message : "Validation failed",
      },
      { status: 400 }
    );
  }
}
