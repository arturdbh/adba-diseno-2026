import { PriceItem } from "@/lib/runtime/price-catalog";

/* ============================================================
   ASSISTANT CONFIG & SMART MATH / QUOTE ENGINE
   - 100% controlable desde /admin (saludo, promoción real opcional,
     reglas personalizadas, horarios, anticipo y escalación).
   - CERO promociones inventadas.
   - Calculadora real de cantidades × precios + sumas + IVA + anticipo 50%.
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
    "Hola, soy el Asesor de ADBA Diseño. Pregúntame precios o dime cantidades (ej. '¿cuánto salen 20 termos?' o 'precio de página web') y te hago la cuenta al instante.",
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
      keywords: "archivo, formato, vector, png, pdf, logo",
      title: "Formatos de archivo aceptados",
      answer:
        "Recibimos vectores (AI, PDF, SVG, EPS) o PNG sin fondo a 300 DPI. Si tu imagen trae fondo blanco, nosotros te apoyamos a limpiarla o vectorizarla antes de producir.",
    },
    {
      id: "rule-envios",
      keywords: "envio, envío, paqueteria, paquetería, domicilio, uber",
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

  const exprMatch = cleaned.match(
    /(\d+(?:\.\d+)?(?:\s*[+\-*/]\s*\d+(?:\.\d+)?)+)/
  );
  if (!exprMatch) return null;

  const tokens = exprMatch[1].match(/\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens || tokens.length < 3) return null;

  // First pass: * and /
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

  // Second pass: + and -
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
]);

function scoreCatalogMatch(segment: string, item: PriceItem): number {
  const segNorm = normalize(segment);
  const hay = normalize(
    `${item.category} ${item.name} ${item.notes ?? ""}`
  );

  // Extract meaningful words (singularize simple trailing 's' / 'es')
  const words = segNorm
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w) && !/^\d+$/.test(w));

  if (words.length === 0) return 0;

  let score = 0;
  for (const w of words) {
    const stem = w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w;
    if (hay.includes(w)) {
      score += w.length >= 4 ? 4 : 2;
    } else if (stem.length >= 3 && hay.includes(stem)) {
      score += 3;
    }
  }
  return score;
}

function extractQuantity(segment: string): number | null {
  const norm = normalize(segment);
  if (/\bmedio\s+metro\b/.test(norm)) return 0.5;
  if (/\bmedia\s+docena\b/.test(norm)) return 6;
  if (/\buna?\s+docena\b/.test(norm)) return 12;
  if (/\bun\s+ciento\b/.test(norm)) return 100;
  if (/\bmedio\s+millar\b/.test(norm)) return 500;
  if (/\bun\s+millar\b/.test(norm)) return 1000;

  // Avoid matching dimensions like 33x48 or 33x120 or 300g
  const strippedDims = norm
    .replace(/\d+\s*[x×]\s*\d+\s*(cm|mm)?/g, " ")
    .replace(/\d+\s*(gr|g|dpi|oz|cm|mm)\b/g, " ");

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

  // 1. Check Admin Custom Rules FIRST (100% control from /admin)
  for (const rule of config.customRules || []) {
    const kws = rule.keywords
      .split(",")
      .map((k) => normalize(k.trim()))
      .filter((k) => k.length >= 2);
    if (kws.some((kw) => norm.includes(kw))) {
      return {
        badge: rule.title || config.assistantName,
        text: rule.answer,
        escalateToHuman: false,
      };
    }
  }

  // 2. Promo question — strictly honest, ZERO invented promos!
  if (/\b(promo|promocion|promociones|oferta|ofertas|descuento|descuentos)\b/.test(norm)) {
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

  // 4. Quantity × Price Calculation (supports multiple items: "20 termos y 5 metros dtf")
  const segments = message
    .split(/\s*(?:\+|,|\by\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const lineItems: { item: PriceItem; qty: number; unitPrice: number; subtotal: number }[] = [];
  for (const seg of segments) {
    const qty = extractQuantity(seg);
    if (qty === null) continue;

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
        lineItems.push({
          item: bestItem,
          qty,
          unitPrice,
          subtotal: qty * unitPrice,
        });
      }
    }
  }

  if (lineItems.length > 0) {
    const wantsIva = /\b(iva|factura)\b/.test(norm);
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
      "Aquí tienes tu estimado en vivo:",
      breakdown,
      wantsIva ? `• IVA (16%): ${formatMxn(iva)}` : null,
      `Total estimado: ${formatMxn(total)}${wantsIva ? " (IVA incluido)" : " (antes de IVA)"}`,
      `Anticipo 50%: ${formatMxn(anticipo)} · 50% al entregar.`,
      config.activePromo.trim() ? `Nota: ${config.activePromo.trim()}` : null,
      "¿Quieres confirmar tu pedido directo por WhatsApp al 55 8393 8608?",
    ].filter(Boolean);

    return {
      badge: "Cálculo de Cotización",
      text: lines.join("\n"),
      escalateToHuman: false,
    };
  }

  // 5. General Price Lookup ("cuanto cuesta...", "precio de...", "lista de precios")
  const asksAllPrices = /\b(lista de precios|todos los precios|catalogo de precios|tabulador)\b/.test(norm);
  const priceIntent =
    asksAllPrices ||
    /\b(precio|precios|cuesta|cuestan|costo|costos|cuanto|cotiza|cotizacion|paquete|paquetes|vale|salen)\b/.test(
      norm
    );

  if (asksAllPrices && priceCatalog.length > 0) {
    const list = priceCatalog
      .slice(0, 12)
      .map((i) => `• ${i.name}: ${i.priceText}`)
      .join("\n");
    return {
      badge: "Precios Vigentes",
      text: `Estos son nuestros precios cargados actualmente:\n${list}\n\nSi quieres que te haga una cuenta, dime producto y cantidad (ej. "20 termos").`,
      escalateToHuman: false,
    };
  }

  // Match specific items in price catalog
  const ranked = priceCatalog
    .map((item) => ({ item, score: scoreCatalogMatch(message, item) }))
    .filter((r) => r.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  if (ranked.length > 0 && (priceIntent || ranked[0].score >= 4)) {
    const list = ranked
      .map(
        ({ item }) =>
          `• ${item.name}: ${item.priceText}${item.notes ? ` (${item.notes})` : ""}`
      )
      .join("\n");
    return {
      badge: "Precios ADBA",
      text: `Precios vigentes en ADBA Diseño:\n${list}\n\nDime cuántas piezas o metros necesitas y te calculo el total al momento.`,
      escalateToHuman: false,
    };
  }

  // 6. Operational info controlled from /admin (hours, address, payment, delivery)
  if (/\b(horario|hora|abren|cierran|sabado|domingo)\b/.test(norm)) {
    return {
      badge: "Horarios",
      text: `Nuestro horario es: ${config.hours}\nUbicación: ${config.address}`,
      escalateToHuman: false,
    };
  }

  if (/\b(ubicacion|direccion|donde estan|mapa|obrera|local)\b/.test(norm)) {
    return {
      badge: "Ubicación",
      text: `Estamos en ${config.address}\nHorario: ${config.hours}`,
      escalateToHuman: false,
    };
  }

  if (/\b(anticipo|pago|pagos|transferencia|tiempo|entrega|tardan)\b/.test(norm)) {
    return {
      badge: "Entregas y Pagos",
      text: `• Forma de pago: ${config.depositPolicy}\n• Tiempo de entrega: ${config.deliveryTime}`,
      escalateToHuman: false,
    };
  }

  // 7. Honest fallback → escalate to Artur on WhatsApp (no fake promises!)
  return {
    badge: "Atención Personalizada",
    text: config.fallbackMessage,
    escalateToHuman: true,
  };
}
