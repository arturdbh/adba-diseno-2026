import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/v1-envelope";
import { readPriceCatalogServer } from "@/app/api/prices/route";
import { searchPriceCatalog } from "@/lib/runtime/price-catalog";
import { getClientIp } from "@/lib/security/admin-auth";
import { checkRateLimit } from "@/lib/security/security-guard";

const QuoteCreateSchema = z.object({
  service: z.enum([
    "web",
    "impresion",
    "dtf_uv",
    "dtf_textil",
    "marca",
    "promocionales",
    "soporte",
  ]),
  quantity: z.number().int().min(1).max(10000).default(1),
  query: z.string().max(300).optional(),
  visitorId: z.string().max(120).optional(),
});

const SERVICE_KEYWORDS: Record<z.infer<typeof QuoteCreateSchema>["service"], string> = {
  web: "páginas web",
  impresion: "impresión digital konica",
  dtf_uv: "dtf uv",
  dtf_textil: "dtf textil",
  marca: "diseño gráfico",
  promocionales: "promocionales",
  soporte: "soporte pc",
};

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`quotes:${ip}`, "publicApi");
  if (!rate.allowed) {
    return apiError("RATE_LIMIT_EXCEEDED", "Demasiadas solicitudes.", 429);
  }

  try {
    const body = await req.json();
    const parsed = QuoteCreateSchema.parse(body);

    const catalog = await readPriceCatalogServer();
    const searchTerm = parsed.query || SERVICE_KEYWORDS[parsed.service];
    const { matches } = searchPriceCatalog(searchTerm, catalog);
    const matchedItem = matches[0] ?? null;

    const unitNumeric = matchedItem?.numericPrice ?? null;
    const isFixed = parsed.service === "web" || parsed.service === "marca";
    const estimatedValueMxn =
      unitNumeric !== null
        ? isFixed
          ? unitNumeric
          : unitNumeric * parsed.quantity
        : null;

    return apiOk(
      {
        quoteId: `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        status: estimatedValueMxn !== null ? "estimated" : "requires_human_quote",
        service: parsed.service,
        quantity: parsed.quantity,
        matchedPriceItem: matchedItem,
        estimatedValueMxn,
        whatsappUrl: `https://wa.me/525583938608?text=${encodeURIComponent(
          `Hola ADBA ad [${SERVICE_KEYWORDS[parsed.service]}] Quiero confirmar cotización para cantidad ${parsed.quantity}.`
        )}`,
        disclaimer:
          "Vigencia 15 días naturales. 50% anticipo y 50% a la entrega en Col. Obrera, CDMX.",
      },
      {},
      201
    );
  } catch (err) {
    return apiError(
      "INVALID_QUOTE_REQUEST",
      err instanceof Error ? err.message : "Invalid quote payload",
      400
    );
  }
}
