import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/v1-envelope";
import { readPriceCatalogServer } from "@/app/api/prices/route";
import {
  generateAgentReply,
  routeQuestionToAgent,
} from "@/lib/experience-os/agent-director";
import { ConversionState } from "@/lib/experience-os/types";
import {
  formatPriceReplyForAssistant,
  searchPriceCatalog,
} from "@/lib/runtime/price-catalog";
import { queryKnowledgeBase } from "@/lib/runtime/whatsapp-intelligence";
import { getClientIp } from "@/lib/security/admin-auth";
import { checkRateLimit } from "@/lib/security/security-guard";

const ChatRequestSchema = z.object({
  sessionId: z.string().min(1).max(120),
  message: z.string().min(1).max(1500),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`assistant:${ip}`, "assistant");
    if (!rate.allowed) {
      return apiError(
        "RATE_LIMIT_EXCEEDED",
        "Límite de 20 mensajes por minuto excedido.",
        429,
        { limit: rate.limit, remaining: 0 }
      );
    }

    const body = await req.json();
    const parsed = ChatRequestSchema.parse(body);

    const catalog = await readPriceCatalogServer();
    const priceCheck = searchPriceCatalog(parsed.message, catalog);
    const routed = routeQuestionToAgent(parsed.message);
    const kb = queryKnowledgeBase(parsed.message);
    const agentReply = generateAgentReply(
      parsed.message,
      ConversionState.INTERESTED
    );

    let responseText: string;
    let source: string;
    let escalateToHuman = false;

    if (priceCheck.isPriceIntent) {
      responseText = formatPriceReplyForAssistant(priceCheck.matches);
      source =
        priceCheck.matches.length > 0 ? "price_catalog" : "human_escalation";
      escalateToHuman = priceCheck.matches.length === 0;
    } else if (kb) {
      responseText = kb.answer;
      source = "knowledge_base";
    } else {
      responseText = agentReply.content;
      source = "specialist_agent";
    }

    return apiOk(
      {
        sessionId: parsed.sessionId,
        agent: routed.toLowerCase(),
        source,
        escalateToHuman,
        response: responseText,
        suggestedAction: agentReply.suggestedAction ?? null,
      },
      {
        rateLimitRemaining: rate.remaining,
      }
    );
  } catch (err) {
    return apiError(
      "INVALID_ASSISTANT_CHAT",
      err instanceof Error ? err.message : "Invalid chat payload",
      400
    );
  }
}
