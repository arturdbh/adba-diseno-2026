import {
  LeadQualification,
  LeadQualificationSchema,
} from "@/contracts/commands";
import {
  BUSINESS_BLUEPRINTS,
  HERO_VARIANTS,
} from "@/lib/experience-os/catalog-data";
import {
  BehaviorProfile,
  ExperienceProfile,
  HeroId,
  MemoryRecord,
} from "@/lib/experience-os/types";

/* ============================================================
   WHATSAPP INTELLIGENCE LAYER · KNOWLEDGE BASE · QUALIFICATION
   Provider-agnostic foundation ready for OpenAI / Gemini / Claude.
   ============================================================ */

export interface KnowledgeEntry {
  id: string;
  category: HeroId | "general";
  question: string;
  answer: string;
  keywords: string[];
}

export const ADBA_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: "kb-dtf-uv-what",
    category: "dtf_uv",
    question: "¿Qué es DTF UV y sobre qué materiales se aplica?",
    answer:
      "El DTF UV estampa tu logo con barniz brillante en relieve 3D táctil sin calor ni planchado. Se adhiere a termos de acero, vasos de cristal, tazas, madera y acrílico con alta resistencia al agua, alcohol y rasguños.",
    keywords: ["dtf uv", "termo", "relieve", "vidrio", "cristal", "metal", "agua", "material", "taza"],
  },
  {
    id: "kb-dtf-textil",
    category: "dtf_textil",
    question: "¿Cómo funciona el DTF Textil para ropa?",
    answer:
      "Imprimimos sobre film transferible con poliamida elástica para playeras, sudaderas y gorras (prendas oscuras y claras en algodón 100%, poliéster y mezclilla). Colores vivos que no se agrietan con las lavadas. Disponible por metro lineal o pieza maquilada.",
    keywords: ["dtf textil", "playera", "sudadera", "gorra", "ropa", "lavada", "metro"],
  },
  {
    id: "kb-formats",
    category: "general",
    question: "¿Qué formatos de archivo aceptan para impresión y DTF?",
    answer:
      "Aceptamos archivos vectoriales (AI, PDF, SVG, EPS) o imágenes PNG con fondo transparente a mínimo 300 DPI en CMYK. Los tiempos regulares son de 24 horas hábiles en nuestra planta de Col. Obrera, CDMX, con 50% de anticipo y 50% al entregar.",
    keywords: ["formato", "archivo", "vector", "pdf", "png", "dpi", "ai", "svg", "anticipo", "entrega", "tiempo", "tarda"],
  },
  {
    id: "kb-impresion-konica",
    category: "printing",
    question: "¿Qué ofrecen en Impresión Digital Konica Minolta?",
    answer:
      "Imprimimos en prensa digital Konica Minolta a todo color desde carta y tabloide rebasado (33 × 48 cm) hasta formatos panorámicos largos de 33 × 120 cm en couché 150–300g, sulfatada, opalina y papel adhesivo. Ideal para tarjetas, volantes, folletos, trípticos largos, menús y catálogos en 24 horas hábiles.",
    keywords: ["impresion", "impresión", "konica", "minolta", "33", "120", "tabloide", "folleto", "volante", "couche", "couché", "poster", "menu", "menú"],
  },
  {
    id: "kb-web",
    category: "web",
    question: "¿Qué incluyen sus Páginas Web y cuáles son los precios?",
    answer:
      "Nuestros 5 Paquetes Oficiales (precios + IVA; Dominio .com + Hosting + SSL incluidos 1er año en paquetes 1 al 4): Inicial/Emprendedor $3,500 + IVA, Gestor WordPress $5,500 + IVA, Completo Pyme Pro con IA $7,500 + IVA (el más vendido), Tienda Virtual Pyme $10,500 + IVA, y Tienda Shopify / Sistemas a Medida desde $14,500 + IVA. A partir del 2.º año aplica renovación anual vigente de hosting y dominio.",
    keywords: ["web", "página", "pagina", "sitio", "seo", "dominio", "ssl", "hosting", "paquete", "precio", "tienda", "shopify"],
  },
  {
    id: "kb-web-mantenimiento",
    category: "web",
    question: "¿Cuánto cuesta el mantenimiento web, qué incluye y qué no?",
    answer:
      "Mantenimiento Esencial: $650/mes + IVA ($6,500/año) con seguridad, SSL, respaldos semanales y 2 ajustes menores/mes. Tienda / Pro: $1,500/mes + IVA ($15,000/año) con respaldos diarios, pasarelas y 4 ajustes/mes. Soporte por evento: $550 + IVA/hora. NO incluye renovación anual de dominio/hosting (2.º año), suscripciones externas (Shopify/APIs), rediseños totales, funciones nuevas a medida ni campañas Ads/redes.",
    keywords: ["mantenimiento", "soporte web", "poliza", "póliza", "renovacion", "renovación", "respaldo", "actualizacion", "actualización"],
  },
  {
    id: "kb-branding",
    category: "branding",
    question: "¿Qué incluye el servicio de Diseño Gráfico y Promocionales?",
    answer:
      "Creamos logotipos vectoriales (AI, PDF, SVG, PNG), Manual de Marca con tipografía y Pantone, tarjetas mate/brillo, papelería, volantes y posts para redes. En promocionales manejamos termos insulados, tazas cerámicas/mágicas, vasos ejecutivos, libretas de curpiel, plumas de aluminio, cilindros y USBs.",
    keywords: ["branding", "logo", "marca", "tarjeta", "promocional", "libreta", "pluma", "usb", "cilindro"],
  },
  {
    id: "kb-pc",
    category: "general",
    question: "¿Qué incluye Soporte y Programas PC?",
    answer:
      "Ofrecemos reparación, actualización e instalación de programas de diseño, arquitectura y oficina, licencias, formateo e instalación limpia de sistema operativo, limpieza de virus y actualización de disco SSD, memoria RAM y pasta térmica.",
    keywords: ["pc", "computadora", "laptop", "formateo", "virus", "ssd", "ram", "programa", "soporte", "licencia"],
  },
];

export function queryKnowledgeBase(query: string): KnowledgeEntry | null {
  const normalized = query.toLowerCase();
  let best: { entry: KnowledgeEntry; hits: number } | null = null;

  for (const entry of ADBA_KNOWLEDGE_BASE) {
    let hits = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw)) hits += 1;
    }
    if (hits > 0 && (!best || hits > best.hits)) {
      best = { entry, hits };
    }
  }
  return best?.entry ?? null;
}

const INTENT_LABELS: Record<HeroId, string> = {
  dtf_uv: "DTF UV",
  dtf_textil: "DTF Textil",
  branding: "Diseño Gráfico",
  printing: "Impresión Digital Konica Minolta",
  web: "Páginas Web",
};

/**
 * Generates a structured context-aware WhatsApp message ready for ADBA's
 * WhatsApp AI Agent (instant automated routing + human escalation to Artur).
 */
export function buildSmartWhatsAppMessage(params: {
  profile: ExperienceProfile;
  behavior: BehaviorProfile;
  memory: MemoryRecord;
  customQtyHint?: string;
}): string {
  const intentLabel = INTENT_LABELS[params.behavior.primaryIntent];

  const parts: string[] = [
    `Hola ADBA ad [${intentLabel}] Quiero información y cotización sobre ${intentLabel}.`,
  ];

  if (params.customQtyHint) {
    parts.push(`Detalle / cantidad estimada: ${params.customQtyHint}.`);
  }

  if (params.behavior.primaryIntent === "web") {
    parts.push("Me interesa conocer cuál de los 5 paquetes web me recomiendan.");
  } else {
    parts.push("¿Me apoyan con precios y tiempo de entrega en Col. Obrera?");
  }

  return parts.join(" ");
}

/**
 * Lead Qualification Engine: evaluates intent, urgency, score and Human Handoff threshold.
 */
export function qualifyLead(params: {
  conversationId: string;
  behavior: BehaviorProfile;
  conversionScore: number;
  messageCount: number;
  requestedCall?: boolean;
}): LeadQualification {
  const intent = params.behavior.primaryIntent;
  const score = Math.min(
    100,
    params.conversionScore +
      params.messageCount * 6 +
      (params.requestedCall ? 35 : 0)
  );

  const urgency: LeadQualification["urgency"] =
    score >= 70 || params.requestedCall
      ? "high"
      : score >= 35
        ? "medium"
        : "low";

  const escalationRequired = score >= 75 || Boolean(params.requestedCall);

  const qualificationStatus: LeadQualification["qualificationStatus"] =
    escalationRequired
      ? "human_handoff_required"
      : score >= 45
        ? "qualified"
        : score >= 20
          ? "qualifying"
          : "browser";

  const recommendedOffer =
    intent === "web"
      ? "Dominio Gratis + SSL + Botón WhatsApp Inteligente"
      : intent === "dtf_uv"
        ? "Promoción Corporativa en Termos y Cilindros DTF UV (-10%)"
        : intent === "dtf_textil"
          ? "Descuento por Volumen en Uniformes DTF Textil"
          : "Paquete Ecosistema Integral ADBA (-10%)";

  return LeadQualificationSchema.parse({
    conversationId: params.conversationId,
    intent,
    urgency,
    leadScore: score,
    qualificationStatus,
    escalationRequired,
    recommendedOffer,
  });
}

export function validateArtworkFile(file: File): {
  valid: boolean;
  message: string;
} {
  const allowedExt = [".ai", ".pdf", ".svg", ".eps", ".png", ".psd", ".jpg", ".jpeg"];
  const lower = file.name.toLowerCase();
  const hasValidExt = allowedExt.some((ext) => lower.endsWith(ext));

  if (!hasValidExt) {
    return {
      valid: false,
      message:
        "Formato no recomendado. Sube AI, PDF, SVG, EPS, PSD o PNG de alta resolución.",
    };
  }

  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > 50) {
    return {
      valid: false,
      message: "El archivo supera 50 MB. Compártelo vía Drive/WeTransfer por WhatsApp.",
    };
  }

  const isVector =
    lower.endsWith(".ai") ||
    lower.endsWith(".pdf") ||
    lower.endsWith(".svg") ||
    lower.endsWith(".eps");

  return {
    valid: true,
    message: isVector
      ? `Vector listo para pre-prensa (${sizeMb.toFixed(2)} MB). Óptimo para DTF UV, Textil y Gran Formato.`
      : `Imagen recibida (${sizeMb.toFixed(2)} MB). Verificaremos 300 DPI y fondo transparente sin costo.`,
  };
}
