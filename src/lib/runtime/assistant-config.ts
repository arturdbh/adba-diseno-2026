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
    "¡Hola! Qué gusto saludarte 👋 Cuéntame qué proyecto tienes en mente — puedo darte precios al momento, hacerte cuentas (ej. '20 termos' o '5 metros dtf textil') o pasarte directo a WhatsApp con el equipo.",
  activePromo: "",
  hours: "Lunes a Viernes de 11:00 am a 6:30 pm.",
  address: "José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX.",
  depositPolicy: "50% de anticipo al autorizar tu diseño y 50% contra entrega.",
  deliveryTime: "24 horas hábiles en producción regular.",
  fallbackMessage:
    "¡Con mucho gusto te ayudamos con ese proyecto! Como requiere revisar medidas o acabados especiales, dale clic aquí abajo y te atiendo personalmente en WhatsApp en unos minutos.",
  customRules: [
    {
      id: "rule-archivos",
      keywords: "formato, formatos, vector, vectores, png, pdf, dpi, resolucion, fondo blanco, archivo",
      title: "Formatos de archivo",
      answer:
        "¡Sin problema! Lo ideal es enviarnos tu archivo en vector (AI, PDF, SVG o EPS) o en PNG sin fondo a 300 DPI. Y si solo lo tienes en JPG o con fondo blanco, no te preocupes: aquí en el taller te ayudamos a limpiarlo o vectorizarlo antes de producir.",
    },
    {
      id: "rule-envios",
      keywords: "envio, envios, paqueteria, domicilio, uber flash",
      title: "Entregas y envíos",
      answer:
        "Puedes pasar a recoger directo a nuestro taller en Col. Obrera (CDMX), o si prefieres te lo mandamos por Uber Flash en CDMX o por paquetería a cualquier parte de México.",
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
 * Real Print-Shop Imposition / Nesting & Material Yield Calculator:
 * Handles questions like:
 * - "cuantas piezas de 5x5cm caben en 1 metro de dtf uv"
 * - "cuantos stickers de 4x6 cm caben en medio metro de dtf uv"
 * - "cuantas tarjetas de 9x5 caben en un tabloide"
 * - "cuantos metros de dtf textil necesito para 120 logos de 10x10 cm"
 */
function tryImpositionCalculation(
  message: string,
  priceCatalog: PriceItem[],
  config: AssistantConfig
): SmartReplyResult | null {
  const norm = normalize(message);

  // Detect piece dimensions: e.g. "5x5cm", "5 x 5 cm", "50x50 mm", "9x5", "10.5 x 7.5 cm"
  const dimMatch = norm.match(
    /(\d+(?:\.\d+)?)\s*(cm|mm)?\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(cm|mm)?/i
  );
  if (!dimMatch) return null;

  const hasFitIntent =
    /\b(caben|cabe|caber|entran|entra|piezas|pieza|stickers|sticker|etiquetas|etiqueta|logos|logo|tarjetas|tarjeta|volantes|volante|disenos|diseno|estampados|estampado|formacion|cabida|aprovechamiento|cuantos|cuantas|metro|metros|tabloide|tabloides|pliego|pliegos|hoja|hojas|carta|dtf|uv|textil|konica)\b/.test(
      norm
    );
  if (!hasFitIntent) return null;

  let pw = Number(dimMatch[1]);
  let ph = Number(dimMatch[3]);
  const unit = (dimMatch[4] || dimMatch[2] || "cm").toLowerCase();
  if (!Number.isFinite(pw) || !Number.isFinite(ph) || pw <= 0 || ph <= 0) return null;

  // Convert mm to cm when specified (or when someone writes e.g. 50x50 mm)
  if (unit === "mm") {
    pw = pw / 10;
    ph = ph / 10;
  }

  // Ignore if the user literally typed the sheet/roll size itself ("33x48" or "33x120" or "58x100") without a piece size
  if (
    (Math.abs(pw - 33) < 0.5 && (Math.abs(ph - 48) < 0.5 || Math.abs(ph - 120) < 0.5)) ||
    (Math.abs(pw - 58) < 1 && (Math.abs(ph - 100) < 1 || Math.abs(ph - 50) < 1))
  ) {
    return null;
  }

  interface SheetSpec {
    label: string;
    unitName: string;
    unitPlural: string;
    usableW: number;
    usableH: number;
    defaultGap: number;
    category: PriceCategory;
    priceKeyword: string;
    isRoll: boolean;
  }

  let spec: SheetSpec;
  if (/\b(dtf\s*uv|uv)\b/.test(norm)) {
    spec = {
      label: "DTF UV (rollo útil 58 × 100 cm por metro)",
      unitName: "metro de DTF UV",
      unitPlural: "metros de DTF UV",
      usableW: 58,
      usableH: 100,
      defaultGap: 0.5,
      category: "DTF UV",
      priceKeyword: "metro",
      isRoll: true,
    };
  } else if (/\b(dtf\s*textil|textil|dtf)\b/.test(norm)) {
    spec = {
      label: "DTF Textil (rollo útil 58 × 100 cm por metro)",
      unitName: "metro de DTF Textil",
      unitPlural: "metros de DTF Textil",
      usableW: 58,
      usableH: 100,
      defaultGap: 1.0,
      category: "DTF Textil",
      priceKeyword: "metro",
      isRoll: true,
    };
  } else if (/\b(120|panoramico|banner)\b/.test(norm)) {
    spec = {
      label: "Konica Minolta Panorámico 33 × 120 cm (área útil 31.5 × 118 cm)",
      unitName: "pliego 33×120 cm",
      unitPlural: "pliegos 33×120 cm",
      usableW: 31.5,
      usableH: 118,
      defaultGap: 0.3,
      category: "Impresión Digital",
      priceKeyword: "120",
      isRoll: false,
    };
  } else if (/\b(carta)\b/.test(norm)) {
    spec = {
      label: "Impresión Carta 21.5 × 28 cm (área útil 20 × 26.5 cm)",
      unitName: "hoja carta",
      unitPlural: "hojas carta",
      usableW: 20,
      usableH: 26.5,
      defaultGap: 0.3,
      category: "Impresión Digital",
      priceKeyword: "carta",
      isRoll: false,
    };
  } else {
    spec = {
      label: "Tabloide Rebasado Konica 33 × 48 cm (área útil 31.5 × 46.5 cm)",
      unitName: "tabloide 33×48 cm",
      unitPlural: "tabloides 33×48 cm",
      usableW: 31.5,
      usableH: 46.5,
      defaultGap: 0.3,
      category: "Impresión Digital",
      priceKeyword: "tabloide",
      isRoll: false,
    };
  }

  // Helper to compute best orientation (normal vs rotated 90°)
  const calcBestFit = (sheetW: number, sheetH: number, gap: number) => {
    const c1 = Math.floor((sheetW + gap) / (pw + gap));
    const r1 = Math.floor((sheetH + gap) / (ph + gap));
    const n1 = Math.max(0, c1) * Math.max(0, r1);

    const c2 = Math.floor((sheetW + gap) / (ph + gap));
    const r2 = Math.floor((sheetH + gap) / (pw + gap));
    const n2 = Math.max(0, c2) * Math.max(0, r2);

    return n2 > n1
      ? { total: n2, cols: Math.max(0, c2), rows: Math.max(0, r2), rotated: true }
      : { total: n1, cols: Math.max(0, c1), rows: Math.max(0, r1), rotated: false };
  };

  // Detect reverse query: "cuantos metros/tabloides necesito para 500 piezas de 5x5 cm"
  const wantsReverse =
    /\b(cuantos\s+(?:metros|tabloides|pliegos|hojas)|necesito\s+para|ocupo\s+para)\b/.test(norm);

  // Extract requested sheet/meter count OR target piece count
  const withoutDim = norm.replace(dimMatch[0], " ");
  const halfMeter = /\bmedio\s+metro\b/.test(withoutDim);
  const meterMatch = withoutDim.match(/(\d+(?:\.\d+)?)\s*(?:metros|metro|m\b|tabloides|tabloide|pliegos|pliego|hojas|hoja)/);
  const pieceCountMatch = withoutDim.match(/(\d+)\s*(?:piezas|pieza|pzas|pza|stickers|sticker|etiquetas|etiqueta|logos|logo|tarjetas|tarjeta|volantes|volante)/);

  // Find matching catalog item price for accurate cost estimate
  const catItem =
    priceCatalog.find(
      (i) =>
        i.category === spec.category &&
        normalize(i.name).includes(spec.priceKeyword)
    ) ?? priceCatalog.find((i) => i.category === spec.category);
  const unitPrice = catItem ? parseNumericPrice(catItem) : null;
  const wantsIva = /\b(iva|factura)\b/.test(norm);

  // Check if piece is larger than usable width/height
  const oneUnitFit = calcBestFit(spec.usableW, spec.usableH, spec.defaultGap);
  if (oneUnitFit.total === 0) {
    return {
      badge: "Cálculo de Cabida",
      text: `Una pieza de ${pw} × ${ph} cm rebasa el área útil de ${spec.label} (${spec.usableW} × ${spec.usableH} cm).\n\nEscríbenos por WhatsApp y te cotizamos la medida o el material ideal para ese tamaño.`,
      escalateToHuman: true,
      whatsappCta: {
        label: "Revisar medida en WhatsApp",
        prefill: `Hola ADBA Diseño, quiero cotizar piezas de ${pw}×${ph} cm en ${spec.category}.`,
      },
    };
  }

  // REVERSE MODE: user asks how many meters/sheets they need for N pieces
  if (wantsReverse && pieceCountMatch) {
    const targetPieces = Number(pieceCountMatch[1]);
    if (Number.isFinite(targetPieces) && targetPieces > 0) {
      const unitsExact = targetPieces / oneUnitFit.total;
      const unitsNeeded = spec.isRoll
        ? Math.max(0.5, Math.ceil(unitsExact * 2) / 2) // round up to nearest 0.5m for rolls
        : Math.max(1, Math.ceil(unitsExact));
      const totalProduced = Math.floor(
        calcBestFit(spec.usableW, spec.usableH * unitsNeeded, spec.defaultGap).total
      );

      const lines = [
        `Para ${targetPieces.toLocaleString("es-MX")} piezas de ${pw} × ${ph} cm en ${spec.label}:`,
        `• Cabida útil (con ${spec.defaultGap} cm de margen de corte): ${oneUnitFit.total} piezas por ${spec.unitName}`,
        `• Material necesario: ${unitsNeeded} ${unitsNeeded === 1 ? spec.unitName : spec.unitPlural} (te rinde hasta ~${totalProduced.toLocaleString("es-MX")} piezas)`,
      ];

      if (unitPrice !== null && catItem) {
        const sub = unitsNeeded * unitPrice;
        const iva = wantsIva ? sub * 0.16 : 0;
        const tot = sub + iva;
        const perPiece = tot / targetPieces;
        lines.push(
          `• Estimado (${catItem.name} a ${formatMxn(unitPrice)}): ${formatMxn(sub)}${wantsIva ? ` + IVA = ${formatMxn(tot)}` : " (+ IVA si requieres factura)"}`,
          `• Costo aproximado por pieza: ~${formatMxn(perPiece)} c/u`,
          `• Anticipo 50%: ${formatMxn(tot * 0.5)} · Entrega en ${config.deliveryTime}`
        );
      }

      return {
        badge: "Cálculo de Cabida y Costo",
        text: lines.join("\n"),
        escalateToHuman: false,
        whatsappCta: {
          label: "Confirmar formación en WhatsApp",
          prefill: `Hola ADBA Diseño, calculé ${unitsNeeded} ${unitsNeeded === 1 ? spec.unitName : spec.unitPlural} para ${targetPieces} piezas de ${pw}×${ph} cm. ¿Me ayudan a confirmar?`,
        },
      };
    }
  }

  // FORWARD MODE: user asks how many pieces fit in N meters / sheets (default 1)
  const units = halfMeter ? 0.5 : meterMatch ? Math.max(0.5, Number(meterMatch[1])) : 1;
  const effectiveH = spec.isRoll ? spec.usableH * units : spec.usableH;
  const fitSafe = spec.isRoll
    ? calcBestFit(spec.usableW, effectiveH, spec.defaultGap)
    : (() => {
        const f = calcBestFit(spec.usableW, spec.usableH, spec.defaultGap);
        return { ...f, total: f.total * Math.round(units) };
      })();
  const fitTight = spec.isRoll
    ? calcBestFit(spec.usableW, effectiveH, 0)
    : (() => {
        const f = calcBestFit(spec.usableW, spec.usableH, 0);
        return { ...f, total: f.total * Math.round(units) };
      })();

  const unitLabel = units === 1 ? `1 ${spec.unitName}` : `${units} ${spec.unitPlural}`;
  const lines = [
    `¡Con gusto! En ${unitLabel} (${spec.usableW} × ${effectiveH} cm de área útil) para piezas de ${pw} × ${ph} cm:`,
    `• Caben ${fitSafe.total.toLocaleString("es-MX")} piezas con margen de corte recomendado (${spec.defaultGap} cm entre piezas · formación de ${fitSafe.cols} × ${fitSafe.rows}).`,
    fitTight.total > fitSafe.total
      ? `• Al corte pegado (sin separación): hasta ${fitTight.total.toLocaleString("es-MX")} piezas (${fitTight.cols} × ${fitTight.rows}).`
      : null,
  ].filter(Boolean) as string[];

  if (unitPrice !== null && catItem) {
    const sub = units * unitPrice;
    const iva = wantsIva ? sub * 0.16 : 0;
    const tot = sub + iva;
    const perPiece = fitSafe.total > 0 ? tot / fitSafe.total : 0;
    lines.push(
      `• Precio estimado (${catItem.name}): ${formatMxn(sub)}${wantsIva ? ` + IVA = ${formatMxn(tot)}` : " (+ IVA si requieres factura)"} → te sale aprox. en ${formatMxn(perPiece)} por pieza.`,
      `• Entrega en ${config.deliveryTime} (${config.depositPolicy})`
    );
  }

  lines.push("Si quieres que te armemos la formación lista para imprimir, mándanos tu diseño por WhatsApp aquí abajo.");

  return {
    badge: "Cálculo de Cabida Exacto",
    text: lines.join("\n"),
    escalateToHuman: false,
    whatsappCta: {
      label: "Enviar diseño y pedir formación",
      prefill: `Hola ADBA Diseño, quiero armar ${unitLabel} con piezas de ${pw}×${ph} cm (aprox. ${fitSafe.total} piezas).`,
    },
  };
}

/**
 * Safe arithmetic evaluator (no eval/Function!) supporting +, -, *, x, /
 * e.g. "cuanto es 25 * 180", "500 + 350 + 120"
 */
function tryDirectArithmetic(message: string): string | null {
  const norm = normalize(message);
  // Never treat physical dimensions (cm/mm/caben/dtf/tabloide) as currency multiplication!
  if (
    /\b(cm|mm|caben|cabe|caber|entran|metro|metros|dtf|tabloide|pliego|carta)\b/.test(norm) &&
    /\d+\s*[x×]\s*\d+/i.test(norm)
  ) {
    return null;
  }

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

export interface SmartReplyWhatsappCta {
  label: string;
  prefill: string;
}

export interface SmartReplyResult {
  badge: string;
  text: string;
  escalateToHuman: boolean;
  whatsappCta?: SmartReplyWhatsappCta;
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

  // 0. Direct request to talk to a human / open WhatsApp
  if (
    /\b(hablar con|asesor humano|persona real|contactar|quiero whatsapp|ir a whatsapp|mandar mensaje|atencion personal)\b/.test(
      norm
    ) ||
    /^(whatsapp|wa|contacto|cotizar)$/.test(norm)
  ) {
    return {
      badge: "Atención Directa",
      text: "¡Claro que sí! Dale clic al botón de abajo y te comunicas directo con nosotros por WhatsApp para revisar tu proyecto paso a paso.",
      escalateToHuman: true,
      whatsappCta: {
        label: "Abrir WhatsApp ahora",
        prefill:
          "Hola ADBA Diseño, vengo de la página web y me gustaría platicar sobre un proyecto.",
      },
    };
  }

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
        whatsappCta:
          rule.id === "rule-archivos"
            ? {
                label: "Enviar mi archivo por WhatsApp",
                prefill:
                  "Hola ADBA Diseño, quiero compartirles mi archivo/logo para revisar si está listo para producción.",
              }
            : undefined,
      };
    }
  }

  // 2. Promo question — strictly honest, ZERO invented promos!
  // Note: do NOT catch "promos" / "promocionales" (which refers to Artículos Promocionales!)
  if (/\b(promocion|promociones|oferta|ofertas|descuento|descuentos)\b/.test(norm)) {
    if (config.activePromo.trim()) {
      return {
        badge: "Promoción Vigente",
        text: `¡Sí tenemos algo activo! ${config.activePromo.trim()}\n\nToca el botón de abajo y te la aplicamos directo en tu pedido.`,
        escalateToHuman: false,
        whatsappCta: {
          label: "Aplicar promoción por WhatsApp",
          prefill: `Hola ADBA Diseño, me interesa aplicar la promoción vigente: "${config.activePromo.trim()}".`,
        },
      };
    }
    return {
      badge: config.assistantName,
      text: "Ahorita manejamos nuestros precios directos de taller (ya sin intermediarios). Pero si tienes un pedido por volumen, con gusto te armamos un precio especial aquí por WhatsApp.",
      escalateToHuman: false,
      whatsappCta: {
        label: "Pedir precio por volumen en WhatsApp",
        prefill:
          "Hola ADBA Diseño, tengo un pedido por volumen y me gustaría cotizar un precio especial.",
      },
    };
  }

  // 2.5 Print-Shop Imposition & Material Yield Calculator ("cuantas piezas de 5x5cm caben en 1 metro de dtf uv")
  const impositionReply = tryImpositionCalculation(message, priceCatalog, config);
  if (impositionReply) {
    return impositionReply;
  }

  // 3. Direct arithmetic calculation ("25 * 180", "450 + 200")
  const mathReply = tryDirectArithmetic(message);
  if (mathReply) {
    return {
      badge: "Cálculo rápido",
      text: `Aquí tienes la cuenta:\n${mathReply}\n\nSi quieres que lo pasemos a una cotización formal o confirmar tu pedido, solo toca abajo.`,
      escalateToHuman: false,
      whatsappCta: {
        label: "Confirmar pedido en WhatsApp",
        prefill: `Hola ADBA Diseño, estuve calculando un estimado (${message}) y me gustaría confirmar los detalles de mi pedido.`,
      },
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

    const summaryForWa = lineItems
      .map((li) => `${li.qty}x ${li.item.name}`)
      .join(", ");

    const lines = [
      "¡Listo! Aquí tienes tu estimado aproximado:",
      breakdown,
      wantsIva ? `• IVA (16%): ${formatMxn(iva)}` : null,
      `Total estimado: ${formatMxn(total)}${wantsIva ? " (IVA incluido)" : " (antes de IVA)"}`,
      `Trabajamos con 50% de anticipo (${formatMxn(anticipo)}) y el resto al entregar.`,
      config.activePromo.trim() ? `Nota: ${config.activePromo.trim()}` : null,
      "¿Te late? Si quieres apartar fecha o ajustar cantidades, mándamelo directo por WhatsApp aquí abajo.",
    ].filter(Boolean);

    return {
      badge: "Tu Estimado",
      text: lines.join("\n"),
      escalateToHuman: false,
      whatsappCta: {
        label: "Enviar este estimado por WhatsApp",
        prefill: `Hola ADBA Diseño, me gustaría confirmar esta cotización: ${summaryForWa} (estimado ${formatMxn(total)}).`,
      },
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
      badge: "Referencia de Precios",
      text: `¡Claro! Te comparto un resumen rápido de nuestros servicios:\n${summaryLines.join("\n")}\n\nDime qué área te interesa (ej. "web", "dtf uv", "impresión" o "20 termos") y te doy el dato exacto o lo revisamos directo por WhatsApp.`,
      escalateToHuman: false,
      whatsappCta: {
        label: "Cotizar mi proyecto en WhatsApp",
        prefill:
          "Hola ADBA Diseño, estuve viendo sus servicios en la web y quiero cotizar un proyecto.",
      },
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
        text: `¡Claro! Estos son nuestros precios vigentes en ${requestedCategory}:\n${list}\n\nSi quieres, dime cuántas piezas o metros necesitas y te saco el total aquí mismo, o mándame mensaje directo por WhatsApp.`,
        escalateToHuman: false,
        whatsappCta: {
          label: `Cotizar ${requestedCategory} por WhatsApp`,
          prefill: `Hola ADBA Diseño, vi sus precios de ${requestedCategory} y me gustaría cotizar un pedido.`,
        },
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
      text: `Aquí tienes lo que encontré para ti:\n${list}\n\nDime cuántas piezas o metros necesitas y te hago la cuenta al momento, o lo vemos directo en WhatsApp.`,
      escalateToHuman: false,
      whatsappCta: {
        label: "Consultar en WhatsApp",
        prefill: `Hola ADBA Diseño, me gustaría cotizar: "${message}".`,
      },
    };
  }

  // 7. Operational info controlled from /admin (hours, address, payment, delivery)
  if (/\b(horario|horarios|hora|abren|cierran|sabado|domingo)\b/.test(norm)) {
    return {
      badge: "Horarios",
      text: `Te atendemos en horario de ${config.hours}\nEstamos en ${config.address} ¡Será un gusto recibirte!`,
      escalateToHuman: false,
      whatsappCta: {
        label: "Confirmar visita por WhatsApp",
        prefill: "Hola ADBA Diseño, quisiera pasar al taller a ver un proyecto.",
      },
    };
  }

  if (/\b(ubicacion|direccion|donde estan|donde quedan|mapa|obrera|local)\b/.test(norm)) {
    return {
      badge: "Ubicación",
      text: `Nuestro taller está en ${config.address}\nHorario: ${config.hours}\nSi quieres te mando la ubicación directo por WhatsApp.`,
      escalateToHuman: false,
      whatsappCta: {
        label: "Pedir ubicación por WhatsApp",
        prefill: "Hola ADBA Diseño, ¿me comparten su ubicación para pasar al taller?",
      },
    };
  }

  if (/\b(anticipo|pago|pagos|transferencia|tiempo|entrega|tardan|factura)\b/.test(norm)) {
    return {
      badge: "Entregas y Pagos",
      text: `Te platico cómo trabajamos:\n• Pagos: ${config.depositPolicy}\n• Entrega: ${config.deliveryTime}\n• Facturamos CFDI (+ IVA) si lo necesitas.\n\n¿Tienes fecha límite para tu proyecto? Escríbenos por WhatsApp y lo coordinamos.`,
      escalateToHuman: false,
      whatsappCta: {
        label: "Coordinar entrega en WhatsApp",
        prefill: "Hola ADBA Diseño, necesito revisar tiempos de entrega para un proyecto.",
      },
    };
  }

  if (/\b(gracias|muchas gracias|te agradezco|excelente|perfecto|super|genial|ok|vale)\b/.test(norm)) {
    return {
      badge: config.assistantName,
      text: "¡Al contrario, para eso estamos! Cuando gustes dar el siguiente paso o enviarnos tu diseño, aquí te dejo el acceso directo a nuestro WhatsApp.",
      escalateToHuman: false,
      whatsappCta: {
        label: "Ir a WhatsApp",
        prefill: "Hola ADBA Diseño, vengo del chat de la página y quisiera continuar mi cotización.",
      },
    };
  }

  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal|como estas)\b/.test(norm)) {
    return {
      badge: config.assistantName,
      text: "¡Hola! Qué gusto tenerte por aquí 😊 ¿En qué te ayudo hoy? Puedo cotizarte Páginas Web, Diseño Gráfico, Impresión Digital, DTF UV, DTF Textil, Promocionales o Soporte PC. Si ya sabes cuántas piezas necesitas, dímelo y te hago la cuenta al instante.",
      escalateToHuman: false,
    };
  }

  // 8. Honest, warm fallback → direct WhatsApp CTA button (no raw phone number)
  const cleanFallback = config.fallbackMessage.includes("55 8393 8608")
    ? DEFAULT_ASSISTANT_CONFIG.fallbackMessage
    : config.fallbackMessage;

  return {
    badge: "Atención Personalizada",
    text: cleanFallback,
    escalateToHuman: true,
    whatsappCta: {
      label: "Hablar directo por WhatsApp",
      prefill: `Hola ADBA Diseño, te escribo desde la página web sobre: "${message}". ¿Me ayudas a cotizarlo?`,
    },
  };
}
