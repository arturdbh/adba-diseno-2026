import { PriceCategory, PriceItem } from "@/lib/runtime/price-catalog";

/* ============================================================
   ASSISTANT CONFIG & SMART MATH / QUOTE ENGINE
   - 100% controlable desde /admin (saludo, promoción real opcional,
     reglas personalizadas, horarios, anticipo y escalación).
   - CERO promociones inventadas.
   - Búsqueda inteligente con sinónimos en español, palabras cortas
     de alto valor (web, uv, dtf, pc, ssd, ram) y calculadora real
     de cantidades × precios + sumas + IVA + anticipo 50%.
   ============================================================ */

export interface AssistantCustomRule {
  id: string;
  keywords: string; // coma separada: "envio, paqueteria, domicilio"
  title: string;
  answer: string;
}

export interface AssistantConfig {
  assistantName: string;
  greeting: string;
  activePromo: string; // Vacío por defecto = no anuncia promociones inexistentes
  hours: string;
  address: string;
  depositPolicy: string;
  deliveryTime: string;
  fallbackMessage: string;
  customRules: AssistantCustomRule[];
}

export const DEFAULT_ASSISTANT_CONFIG: AssistantConfig = {
  assistantName: "Asesor ADBA",
  greeting:
    "Hola, soy el Asesor de ADBA Diseño. Pregúntame precios (ej. 'precio web', 'dtf uv', 'tarjetas') o dime cantidades (ej. '20 termos' o '5 metros dtf textil') y te hago la cuenta al instante.",
  activePromo: "",
  hours: "Lunes a Sábado de 09:00 a 19:00 hrs.",
  address: "José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX.",
  depositPolicy: "50% de anticipo al autorizar diseño y 50% contra entrega.",
  deliveryTime: "24 a 48 horas hábiles en producción regular.",
  fallbackMessage:
    "Para darte una cotización exacta de este trabajo especial, escríbenos directo por WhatsApp al 55 8393 8608 y te atendemos personalmente.",
  customRules: [
    {
      id: "rule-archivos",
      keywords: "formato, formatos, vector, vectores, png, pdf, dpi, resolucion, fondo blanco, archivo",
      title: "Formatos de archivo aceptados",
      answer:
        "Recibimos vectores (AI, PDF, SVG, EPS) o PNG sin fondo a 300 DPI. Si tu imagen trae fondo blanco, nosotros te apoyamos a limpiarla o vectorizarla antes de producir.",
    },
    {
      id: "rule-envios",
      keywords: "envio, envios, paqueteria, domicilio, uber flash",
      title: "Entregas y envíos",
      answer:
        "Puedes recoger directo en nuestro taller en Col. Obrera, CDMX o coordinar envío por Uber Flash en CDMX y paquetería a todo México.",
    },
  ],
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function parseNumericPrice(item: PriceItem): number | null {
  if (typeof item.numericPrice === "number" && item.numericPrice > 0) {
    return item.numericPrice;
  }
  const match = item.priceText.replace(/,/g, "").match(/\d+(?:\.\d{1,2})?/);
  if (!match) return null;
  const val = Number(match[0]);
  return Number.isFinite(val) && val > 0 ? val : null;
}

function formatMxn(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return `$${rounded.toLocaleString("es-MX", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  })} MXN`;
}

/**
 * Safe arithmetic evaluator (no eval/Function!) supporting +, -, *, x, /
 * e.g. "cuanto es 25 * 180", "500 + 350 + 120"
 */
function tryDirectArithmetic(message: string): string | null {
  const cleaned = message
    .replace(/,/g, "")
    .replace(/\bpor\b/gi, "*")
    .replace(/\bmas\b|\bmás\b/gi, "+")
    .replace(/\bmenos\b/gi, "-")
    .replace(/\bentre\b/gi, "/")
    .replace(/[×xX](?=\s*\d)/g, "*");

  // Ignore dimension strings like "33x48" or "33x120" when user mentions printing dimensions
  if (/\b33\s*\*\s*(48|120)\b/.test(cleaned) || /\b58\s*\*\s*50\b/.test(cleaned)) {
    return null;
  }

  const exprMatch = cleaned.match(
    /(\d+(?:\.\d+)?(?:\s*[+\-*/]\s*\d+(?:\.\d+)?)+)/
  );
  if (!exprMatch) return null;

  const tokens = exprMatch[1].match(/\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens || tokens.length < 3) return null;

  const stack: (number | string)[] = [];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok === "*" || tok === "/") {
      const prev = Number(stack.pop());
      const next = Number(tokens[i + 1]);
      if (!Number.isFinite(prev) || !Number.isFinite(next)) return null;
      if (tok === "/" && next === 0) return null;
      stack.push(tok === "*" ? prev * next : prev / next);
      i += 2;
    } else if (tok === "+" || tok === "-") {
      stack.push(tok);
      i += 1;
    } else {
      stack.push(Number(tok));
      i += 1;
    }
  }

  let total = Number(stack[0]);
  if (!Number.isFinite(total)) return null;
  for (let j = 1; j < stack.length; j += 2) {
    const op = stack[j];
    const val = Number(stack[j + 1]);
    if (!Number.isFinite(val)) return null;
    total = op === "+" ? total + val : total - val;
  }

  const wantsIva = /\b(iva|factura)\b/i.test(normalize(message));
  const exprPretty = exprMatch[1].replace(/\*/g, "×");
  if (wantsIva) {
    const iva = total * 0.16;
    return `Cálculo rápido:\n• ${exprPretty} = ${formatMxn(total)}\n• IVA (16%): ${formatMxn(iva)}\n• Total con IVA: ${formatMxn(total + iva)}`;
  }
  return `Cálculo rápido:\n• ${exprPretty} = ${formatMxn(total)}`;
}

const STOPWORDS = new Set([
  "cuanto",
  "cuantos",
  "cuantas",
  "cuesta",
  "cuestan",
  "salen",
  "sale",
  "seria",
  "serian",
  "precio",
  "precios",
  "costo",
  "costos",
  "cotiza",
  "cotizar",
  "cotizacion",
  "quiero",
  "necesito",
  "para",
  "como",
  "hola",
  "buenas",
  "buenos",
  "dias",
  "tardes",
  "noches",
  "unos",
  "unas",
  "con",
  "sin",
  "por",
  "del",
  "las",
  "los",
  "una",
  "uno",
  "que",
  "mas",
  "iva",
  "factura",
  "piezas",
  "pieza",
  "pzas",
  "pza",
  "unidades",
  "mxn",
  "pesos",
  "tienen",
  "tiene",
  "hacen",
  "maneja",
  "manejan",
  "cual",
  "cuales",
  "son",
  "tus",
  "sus",
  "mis",
  "sobre",
  "info",
  "informacion",
  "me",
  "puedes",
  "dar",
  "ver",
  "de",
  "el",
  "la",
  "en",
  "un",
  "mi",
]);

// High-value short keywords (2-3 chars) that must ALWAYS carry strong weight
const HIGH_SIGNAL_SHORT = new Set([
  "web",
  "dtf",
  "uv",
  "pc",
  "ssd",
  "ram",
  "seo",
  "usb",
  "3d",
  "ia",
  "cms",
]);

// Spanish synonyms -> normalized domain terms present in catalog items
const SYNONYM_MAP: Record<string, string[]> = {
  sitio: ["web", "pagina"],
  sitios: ["web", "pagina"],
  paginas: ["web", "pagina"],
  pagina: ["web", "pagina"],
  ecommerce: ["tienda", "virtual", "shopify"],
  landing: ["inicial", "landing", "web"],
  poliza: ["mantenimiento", "web"],
  polizas: ["mantenimiento", "web"],
  camiseta: ["playera", "textil"],
  camisetas: ["playera", "textil"],
  ropa: ["playera", "textil"],
  uniforme: ["playera", "textil", "mandil"],
  uniformes: ["playera", "textil", "mandil"],
  sudadera: ["textil", "playera"],
  sudaderas: ["textil", "playera"],
  cilindro: ["termo", "promocional"],
  cilindros: ["termo", "promocional"],
  vaso: ["termo", "uv"],
  vasos: ["termo", "uv"],
  botella: ["termo", "uv"],
  boligrafo: ["pluma", "promocional"],
  boligrafos: ["pluma", "promocional"],
  cuaderno: ["libreta", "curpiel"],
  promos: ["promocional", "termo", "taza"],
  regalo: ["promocional", "termo", "taza"],
  regalos: ["promocional", "termo", "taza"],
  laptop: ["pc", "formateo", "soporte"],
  computadora: ["pc", "formateo", "soporte"],
  compu: ["pc", "formateo", "soporte"],
  formatear: ["formateo", "pc"],
  windows: ["formateo", "pc"],
  office: ["programas", "pc"],
  adobe: ["programas", "pc"],
  autocad: ["programas", "pc"],
  disco: ["ssd", "pc"],
  memoria: ["ram", "pc"],
  branding: ["logotipo", "identidad", "marca"],
  identidad: ["logotipo", "manual", "marca"],
  logo: ["logotipo", "diseno"],
  logos: ["logotipo", "diseno"],
  impresiones: ["impresion", "konica", "tabloide"],
  imprimir: ["impresion", "konica", "tabloide"],
  copias: ["impresion", "tabloide"],
  volantes: ["volante", "diseno", "impresion"],
  stickers: ["adhesivo", "impresion"],
  etiquetas: ["adhesivo", "impresion"],
  rigidos: ["uv", "dtf"],
  rigido: ["uv", "dtf"],
};

function stemWord(w: string): string {
  if (w.length > 5 && w.endsWith("es")) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith("s")) return w.slice(0, -1);
  return w;
}

function expandQueryTokens(segment: string): string[] {
  const segNorm = normalize(segment);
  const rawWords = segNorm
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w) && !/^\d+$/.test(w));

  const expanded: string[] = [];
  for (const w of rawWords) {
    expanded.push(w);
    const stem = stemWord(w);
    if (stem !== w && stem.length >= 3) expanded.push(stem);
    const syns = SYNONYM_MAP[w] ?? SYNONYM_MAP[stem];
    if (syns) {
      for (const s of syns) expanded.push(s);
    }
  }
  return Array.from(new Set(expanded));
}

function scoreCatalogMatch(segment: string, item: PriceItem): number {
  const tokens = expandQueryTokens(segment);
  if (tokens.length === 0) return 0;

  const nameNorm = normalize(item.name);
  const catNorm = normalize(item.category);
  const notesNorm = normalize(item.notes ?? "");

  const nameWords = new Set(nameNorm.split(/[^a-z0-9]+/).filter(Boolean));
  const catWords = new Set(catNorm.split(/[^a-z0-9]+/).filter(Boolean));
  const notesWords = new Set(notesNorm.split(/[^a-z0-9]+/).filter(Boolean));

  let score = 0;
  for (const tok of tokens) {
    if (nameWords.has(tok)) {
      score += HIGH_SIGNAL_SHORT.has(tok) || tok.length >= 4 ? 10 : 7;
    } else if (tok.length >= 4 && nameNorm.includes(tok)) {
      score += 7;
    } else if (catWords.has(tok)) {
      score += HIGH_SIGNAL_SHORT.has(tok) || tok.length >= 4 ? 5 : 3;
    } else if (notesWords.has(tok)) {
      score += 2;
    } else if (tok.length >= 4 && notesNorm.includes(tok)) {
      score += 1;
    }
  }

  // Extra disambiguation for specific variants and dimensions
  const segNorm = normalize(segment);
  if (segNorm.includes("uv") && item.category === "DTF UV") score += 6;
  if (segNorm.includes("textil") && item.category === "DTF Textil") score += 6;
  if (segNorm.includes("mantenimiento") && nameNorm.includes("mantenimiento")) score += 8;
  if (segNorm.includes("shopify") && nameNorm.includes("shopify")) score += 8;
  if (segNorm.includes("wordpress") && nameNorm.includes("wordpress")) score += 8;
  if (segNorm.includes("tienda") && nameNorm.includes("tienda")) score += 6;
  if ((segNorm.includes("120") || segNorm.includes("banner")) && nameNorm.includes("120")) score += 10;
  if ((segNorm.includes("48") || segNorm.includes("tabloide")) && nameNorm.includes("48")) score += 8;

  return score;
}

function detectRequestedCategory(norm: string): PriceCategory | null {
  if (/\b(web|pagina|paginas|sitio|sitios|wordpress|shopify|tienda virtual|mantenimiento web)\b/.test(norm)) {
    return "Páginas Web";
  }
  if (/\b(dtf uv|uv 3d|rigido|rigidos)\b/.test(norm) || (/\buv\b/.test(norm) && !/\btextil\b/.test(norm))) {
    return "DTF UV";
  }
  if (/\b(dtf textil|textil|playera|playeras|gorra|gorras|mandil|mandiles|ropa|uniforme|uniformes)\b/.test(norm)) {
    return "DTF Textil";
  }
  if (/\b(impresion|impresiones|konica|minolta|tabloide|couche|adhesivo|banner|33x48|33x120)\b/.test(norm)) {
    return "Impresión Digital";
  }
  if (/\b(promocional|promocionales|promos|termo|termos|taza|tazas|libreta|libretas|pluma|plumas)\b/.test(norm)) {
    return "Promocionales";
  }
  if (/\b(diseno|diseño|logo|logotipo|logos|branding|identidad|manual|tarjetas|tarjeta)\b/.test(norm)) {
    return "Diseño Gráfico";
  }
  if (/\b(pc|laptop|computadora|compu|formateo|formatear|virus|ssd|ram|programas|soporte pc)\b/.test(norm)) {
    return "Soporte PC";
  }
  return null;
}

function extractQuantity(segment: string): number | null {
  const norm = normalize(segment);
  if (/\bmedio\s+metro\b/.test(norm)) return 0.5;
  if (/\bmedia\s+docena\b/.test(norm)) return 6;
  if (/\buna?\s+docena\b/.test(norm)) return 12;
  if (/\bun\s+ciento\b/.test(norm)) return 100;
  if (/\bmedio\s+millar\b/.test(norm)) return 500;
  if (/\bun\s+millar\b/.test(norm)) return 1000;

  // Strip dimensions/weights/package counts that are not order quantities
  const strippedDims = norm
    .replace(/\d+\s*[x×]\s*\d+\s*(cm|mm)?/g, " ")
    .replace(/\d+\s*(gr|g|dpi|oz|cm|mm|3d|24|48|7)\b/g, " ");

  const m = strippedDims.match(/\b(\d+(?:\.\d+)?)\b/);
  if (!m) return null;
  const qty = Number(m[1]);
  return Number.isFinite(qty) && qty > 0 && qty <= 100000 ? qty : null;
}

export interface SmartReplyResult {
  badge: string;
  text: string;
  escalateToHuman: boolean;
}

export function resolveSmartAssistantReply(
  rawMessage: string,
  priceCatalog: PriceItem[],
  config: AssistantConfig
): SmartReplyResult {
  const message = rawMessage.trim();
  const norm = normalize(message);

  const hasPriceSignal =
    /\b(precio|precios|cuesta|cuestan|costo|costos|cuanto|cotiza|cotizar|cotizacion|paquete|paquetes|vale|salen|sale|tarifa|lista|catalogo|tabulador)\b/.test(
      norm
    ) || /\b\d+\b/.test(norm);

  // 1. Check Admin Custom Rules FIRST (only bypass file-format rule if user is asking for prices/quantities)
  for (const rule of config.customRules || []) {
    if (rule.id === "rule-archivos" && hasPriceSignal) continue;
    const kws = rule.keywords
      .split(",")
      .map((k) => normalize(k.trim()))
      .filter((k) => k.length >= 2);
    if (kws.some((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(norm))) {
      return {
        badge: rule.title || config.assistantName,
        text: rule.answer,
        escalateToHuman: false,
      };
    }
  }

  // 2. Promo question — strictly honest, ZERO invented promos!
  // Note: do NOT catch "promos" / "promocionales" (which refers to Artículos Promocionales!)
  if (/\b(promocion|promociones|oferta|ofertas|descuento|descuentos)\b/.test(norm)) {
    if (config.activePromo.trim()) {
      return {
        badge: "Promoción Vigente",
        text: `${config.activePromo.trim()}\n\nEscríbenos por WhatsApp al 55 8393 8608 para aplicarla a tu pedido.`,
        escalateToHuman: false,
      };
    }
    return {
      badge: config.assistantName,
      text: "Por el momento trabajamos con nuestros precios directos de taller (sin promociones adicionales vigentes). Si tu pedido es por volumen, podemos revisarte un precio especial por WhatsApp al 55 8393 8608.",
      escalateToHuman: false,
    };
  }

  // 3. Direct arithmetic calculation ("25 * 180", "450 + 200")
  const mathReply = tryDirectArithmetic(message);
  if (mathReply) {
    return {
      badge: "Calculadora ADBA",
      text: mathReply,
      escalateToHuman: false,
    };
  }

  // 4. Quantity × Price Calculation (supports multiple items: "20 termos y 5 metros dtf textil")
  const segments = message
    .split(/\s*(?:\+|,|\by\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const lineItems: {
    item: PriceItem;
    qty: number;
    unitPrice: number;
    subtotal: number;
  }[] = [];

  for (const seg of segments) {
    const qty = extractQuantity(seg);
    if (qty === null) continue;

    // Avoid treating "1000 tarjetas" as 1000 × $550 (when item itself is already per 1,000)
    let bestItem: PriceItem | null = null;
    let bestScore = 0;
    for (const item of priceCatalog) {
      const s = scoreCatalogMatch(seg, item);
      if (s > bestScore) {
        bestScore = s;
        bestItem = item;
      }
    }
    if (bestItem && bestScore >= 3) {
      const unitPrice = parseNumericPrice(bestItem);
      if (unitPrice !== null) {
        const isPerThousand = /1,?000\s*pzas/i.test(bestItem.name);
        const effectiveQty = isPerThousand && qty >= 500 ? qty / 1000 : qty;
        lineItems.push({
          item: bestItem,
          qty: effectiveQty,
          unitPrice,
          subtotal: effectiveQty * unitPrice,
        });
      }
    }
  }

  if (lineItems.length > 0) {
    const wantsIva =
      /\b(iva|factura)\b/.test(norm) ||
      lineItems.some((li) => /\+\s*iva/i.test(li.item.priceText));
    const subtotalAll = lineItems.reduce((sum, li) => sum + li.subtotal, 0);
    const iva = wantsIva ? subtotalAll * 0.16 : 0;
    const total = subtotalAll + iva;
    const anticipo = total * 0.5;

    const breakdown = lineItems
      .map(
        (li) =>
          `• ${li.qty} × ${li.item.name} (${formatMxn(li.unitPrice)} c/u) = ${formatMxn(li.subtotal)}`
      )
      .join("\n");

    const lines = [
      "Estimado en vivo:",
      breakdown,
      wantsIva ? `• IVA (16%): ${formatMxn(iva)}` : null,
      `Total estimado: ${formatMxn(total)}${wantsIva ? " (IVA incluido)" : " (antes de IVA)"}`,
      `Anticipo 50%: ${formatMxn(anticipo)} · 50% al entregar.`,
      config.activePromo.trim() ? `Nota: ${config.activePromo.trim()}` : null,
      "Si deseas ajustar volumen o confirmar tu orden, escríbenos por WhatsApp al 55 8393 8608.",
    ].filter(Boolean);

    return {
      badge: "Cálculo de Cotización",
      text: lines.join("\n"),
      escalateToHuman: false,
    };
  }

  // 5. Full Catalog Overview ("lista de precios", "todos los precios", "que servicios tienen")
  const asksAllPrices =
    /\b(lista de precios|todos los precios|catalogo de precios|tabulador|que servicios|servicios tienen)\b/.test(
      norm
    ) || /^(precios|lista|catalogo|servicios)$/.test(norm);

  if (asksAllPrices && priceCatalog.length > 0) {
    const byCategory = new Map<string, PriceItem[]>();
    for (const item of priceCatalog) {
      const arr = byCategory.get(item.category) ?? [];
      arr.push(item);
      byCategory.set(item.category, arr);
    }
    const summaryLines: string[] = [];
    for (const [cat, items] of byCategory.entries()) {
      const sample = items
        .slice(0, 2)
        .map((i) => `${i.name.split(" (")[0]}: ${i.priceText}`)
        .join(" · ");
      summaryLines.push(`• ${cat}: ${sample}`);
    }
    return {
      badge: "Lista de Precios ADBA",
      text: `Precios de referencia por área:\n${summaryLines.join("\n")}\n\nEscribe el servicio (ej. "web", "dtf uv", "impresión", "termos") o una cantidad (ej. "20 termos") y te doy el desglose exacto.`,
      escalateToHuman: false,
    };
  }

  // 6. Specific Item or Category Price Lookup
  const ranked = priceCatalog
    .map((item) => ({ item, score: scoreCatalogMatch(message, item) }))
    .filter((r) => r.score >= 3)
    .sort((a, b) => b.score - a.score);

  const requestedCategory = detectRequestedCategory(norm);

  // If user asked broadly for a category (e.g. "precios web", "dtf textil", "soporte pc")
  if (requestedCategory) {
    const rawCatItems = priceCatalog.filter((i) => i.category === requestedCategory);
    const catItems = rawCatItems.map((item) => ({
      item,
      score: scoreCatalogMatch(message, item),
    }));
    const maxScore = Math.max(0, ...catItems.map((c) => c.score));
    const minScore = Math.min(...catItems.map((c) => c.score));
    // Re-sort only when the query clearly targets a specific product inside the category
    const ordered =
      maxScore >= 12 && maxScore - minScore >= 5
        ? [...catItems].sort((a, b) => b.score - a.score)
        : catItems;

    if (ordered.length > 0) {
      const filtered = /\b(mantenimiento|poliza|polizas)\b/.test(norm)
        ? ordered.filter(
            ({ item }) =>
              normalize(item.name).includes("mantenimiento") ||
              normalize(item.name).includes("soporte")
          )
        : ordered;

      const list = filtered
        .slice(0, 9)
        .map(
          ({ item }) =>
            `• ${item.name}: ${item.priceText}${item.notes ? ` — ${item.notes}` : ""}`
        )
        .join("\n");

      return {
        badge: `Precios · ${requestedCategory}`,
        text: `Precios vigentes de ${requestedCategory}:\n${list}\n\nDime cuántas piezas o metros necesitas y te calculo el total al instante.`,
        escalateToHuman: false,
      };
    }
  }

  if (ranked.length > 0) {
    const list = ranked
      .slice(0, 6)
      .map(
        ({ item }) =>
          `• ${item.name}: ${item.priceText}${item.notes ? ` — ${item.notes}` : ""}`
      )
      .join("\n");
    return {
      badge: "Precios ADBA",
      text: `Precios vigentes en ADBA Diseño:\n${list}\n\nDime cuántas piezas o metros necesitas y te calculo el total al momento.`,
      escalateToHuman: false,
    };
  }

  // 7. Operational info controlled from /admin (hours, address, payment, delivery)
  if (/\b(horario|horarios|hora|abren|cierran|sabado|domingo)\b/.test(norm)) {
    return {
      badge: "Horarios",
      text: `Nuestro horario es: ${config.hours}\nUbicación: ${config.address}`,
      escalateToHuman: false,
    };
  }

  if (/\b(ubicacion|direccion|donde estan|donde quedan|mapa|obrera|local)\b/.test(norm)) {
    return {
      badge: "Ubicación",
      text: `Estamos en ${config.address}\nHorario: ${config.hours}`,
      escalateToHuman: false,
    };
  }

  if (/\b(anticipo|pago|pagos|transferencia|tiempo|entrega|tardan|factura)\b/.test(norm)) {
    return {
      badge: "Entregas y Pagos",
      text: `• Forma de pago: ${config.depositPolicy}\n• Tiempo de entrega: ${config.deliveryTime}\n• Facturación CFDI disponible (+ IVA).`,
      escalateToHuman: false,
    };
  }

  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal)\b/.test(norm)) {
    return {
      badge: config.assistantName,
      text: "¡Hola! Pregúntame por precios de Páginas Web, Diseño Gráfico, Impresión Konica Minolta, DTF UV, DTF Textil, Promocionales o Soporte PC — o dime una cantidad (ej. '20 termos' o '5 metros dtf textil') y te hago la cuenta al instante.",
      escalateToHuman: false,
    };
  }

  // 8. Honest fallback → escalate to Artur on WhatsApp ONLY for truly unknown custom requests
  return {
    badge: "Atención Personalizada",
    text: config.fallbackMessage,
    escalateToHuman: true,
  };
}
