import { apiOk } from "@/lib/api/v1-envelope";
import { ensureSystemBootstrapped } from "@/lib/runtime/boot-sequence";

export async function GET() {
  const bootStatus = ensureSystemBootstrapped();
  return apiOk({ bootStatus });
}
