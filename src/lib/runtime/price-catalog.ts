/* ============================================================
   ADBA PRICE CATALOG ENGINE — LISTA DE PRECIOS PARA EL ASESOR
   - Permite pegar una lista libre de precios (texto plano, CSV o
     líneas tipo "Producto - $Precio") y los acomoda por categoría.
   - El Asesor web y el handoff de WhatsApp consultan estos precios
     en tiempo real para responder cotizaciones exactas.
   ============================================================ */

export type PriceCategory =
  | "Páginas Web"
  | "Diseño Gráfico"
  | "Impresión Digital"
  | "DTF UV"
  | "DTF Textil"
  | "Promocionales"
  | "Soporte PC"
  | "General";

export interface PriceItem {
  id: string;
  category: PriceCategory;
  name: string;
  priceText: string; // e.g. "$2,500 MXN", "$280 / metro"
  numericPrice?: number;
  notes?: string;
}

export const PRICE_CATEGORIES: PriceCategory[] = [
  "Diseño Gráfico",
  "Impresión Digital",
  "DTF UV",
  "DTF Textil",
  "Promocionales",
  "Soporte PC",
  "Páginas Web",
  "General",
];

export const DEFAULT_PRICE_CATALOG: PriceItem[] = [
  {
    id: "web-1",
    category: "Páginas Web",
    name: "Paquete Inicial / Emprendedor (Landing Page 1 sección)",
    priceText: "$3,500 MXN + IVA",
    numericPrice: 3500,
    notes: "Incluye Dominio .com + Hosting 1er año + SSL y botón WhatsApp",
  },
  {
    id: "web-2",
    category: "Páginas Web",
    name: "Gestor Autoadministrable (WordPress Custom)",
    priceText: "$5,500 MXN + IVA",
    numericPrice: 5500,
    notes: "Panel autoadministrable, SEO, capacitación en video, Dominio + Hosting 1er año",
  },
  {
    id: "web-3",
    category: "Páginas Web",
    name: "Paquete Completo / Pyme Pro con Agente IA (El Más Vendido)",
    priceText: "$7,500 MXN + IVA",
    numericPrice: 7500,
    notes: "Multi-página, Agente IA en chat, galería, WhatsApp, Dominio + Hosting 1er año",
  },
  {
    id: "web-4",
    category: "Páginas Web",
    name: "Tienda Virtual Pyme (hasta 40 productos)",
    priceText: "$10,500 MXN + IVA",
    numericPrice: 10500,
    notes: "Carrito, cobro Stripe/Mercado Pago, pedidos WhatsApp, Dominio + Hosting 1er año",
  },
  {
    id: "web-5",
    category: "Páginas Web",
    name: "Tienda Shopify Profesional",
    priceText: "$14,500 MXN + IVA",
    numericPrice: 14500,
    notes: "Configuración completa Shopify (mensualidad Shopify directa por cuenta del cliente)",
  },
  {
    id: "web-6",
    category: "Páginas Web",
    name: "Sistemas y Aplicaciones Web a Medida",
    priceText: "Desde $18,500 MXN + IVA",
    numericPrice: 18500,
    notes: "Reservaciones, cotizadores dinámicos o módulos personalizados",
  },
  {
    id: "web-maint-1",
    category: "Páginas Web",
    name: "Mantenimiento Web Esencial (Mensual)",
    priceText: "$650 MXN/mes + IVA",
    numericPrice: 650,
    notes: "Seguridad, SSL, respaldos semanales y hasta 2 ajustes menores/mes (o $6,500/año + IVA). No incluye renovación de hosting/dominio.",
  },
  {
    id: "web-maint-2",
    category: "Páginas Web",
    name: "Mantenimiento Web Tienda / Pro (Mensual)",
    priceText: "$1,500 MXN/mes + IVA",
    numericPrice: 1500,
    notes: "Respaldos diarios, revisión de pasarelas, monitoreo y hasta 4 ajustes/mes o 10 productos (o $15,000/año + IVA). No incluye hosting ni Shopify.",
  },
  {
    id: "web-maint-3",
    category: "Páginas Web",
    name: "Soporte Web por Evento (Sin póliza)",
    priceText: "$550 MXN + IVA / hora",
    numericPrice: 550,
    notes: "Mínimo 1 hora por solicitud para cambios puntuales o correcciones.",
  },
  // --- DISEÑO GRÁFICO ---
  {
    id: "diseno-1",
    category: "Diseño Gráfico",
    name: "Diseño de Logotipo Profesional (Vectores AI/PDF/SVG/PNG)",
    priceText: "$2,800 MXN + IVA",
    numericPrice: 2800,
    notes: "Propuestas originales, entregas editables y paleta Pantone/CMYK.",
  },
  {
    id: "diseno-2",
    category: "Diseño Gráfico",
    name: "Identidad Completa + Manual de Marca",
    priceText: "$4,800 MXN + IVA",
    numericPrice: 4800,
    notes: "Logotipo vectorial, manual de uso, tipografías, papelería y kit redes.",
  },
  {
    id: "diseno-3",
    category: "Diseño Gráfico",
    name: "Diseño de Arte / Volante / Tarjeta / Post",
    priceText: "$450 MXN",
    numericPrice: 450,
    notes: "Archivo listo para prensa Konica Minolta o redes sociales.",
  },
  {
    id: "diseno-4",
    category: "Diseño Gráfico",
    name: "Tarjetas de Presentación (1,000 pzas mate o brillo)",
    priceText: "$550 MXN",
    numericPrice: 550,
    notes: "Impresión a color sobre couché 300g (diseño aparte si no traes archivo).",
  },
  // --- IMPRESIÓN DIGITAL KONICA MINOLTA ---
  {
    id: "imp-1",
    category: "Impresión Digital",
    name: "Impresión Tabloide Rebasado 33×48 cm (Couché 300g, 1 lado)",
    priceText: "$15 MXN / pliego",
    numericPrice: 15,
    notes: "Prensa láser Konica Minolta a todo color; baja por volumen (+50 pliegos).",
  },
  {
    id: "imp-2",
    category: "Impresión Digital",
    name: "Impresión Banner Largo 33×120 cm (Konica Minolta)",
    priceText: "$85 MXN / pliego",
    numericPrice: 85,
    notes: "Formato panorámico a todo color en couché 250–300g o sulfatada.",
  },
  {
    id: "imp-3",
    category: "Impresión Digital",
    name: "Impresión Papel Adhesivo Tabloide 33×48 cm",
    priceText: "$22 MXN / pliego",
    numericPrice: 22,
    notes: "Etiquetas y stickers a todo color en prensa Konica Minolta.",
  },
  // --- DTF UV 3D ---
  {
    id: "uv-1",
    category: "DTF UV",
    name: "DTF UV 3D por Metro Lineal (58 cm ancho)",
    priceText: "$420 MXN / metro",
    numericPrice: 420,
    notes: "Barniz brillante en relieve 3D listo para pegar en rígidos sin calor.",
  },
  {
    id: "uv-2",
    category: "DTF UV",
    name: "DTF UV 3D Medio Metro (58×50 cm)",
    priceText: "$240 MXN / planilla",
    numericPrice: 240,
    notes: "Ideal para logos de termos, tazas, vidrio, acrílico y plumas.",
  },
  // --- DTF TEXTIL ---
  {
    id: "textil-1",
    category: "DTF Textil",
    name: "DTF Textil por Metro Lineal (58 cm ancho)",
    priceText: "$190 MXN / metro",
    numericPrice: 190,
    notes: "Poliamida elástica HD +50 lavadas; mejora precio a partir de 5 metros.",
  },
  {
    id: "textil-2",
    category: "DTF Textil",
    name: "Playera Personalizada con DTF Textil (negra, blanca o color)",
    priceText: "$195 MXN / pza",
    numericPrice: 195,
    notes: "Algodón peinado con estampado frente o espalda; descuento desde 12 pzas.",
  },
  {
    id: "textil-3",
    category: "DTF Textil",
    name: "Gorra Personalizada con DTF Textil",
    priceText: "$160 MXN / pza",
    numericPrice: 160,
    notes: "Gorra trucker o acrílica en negro, blanco o colores con tu logo.",
  },
  {
    id: "textil-4",
    category: "DTF Textil",
    name: "Mandil Personalizado con DTF Textil",
    priceText: "$240 MXN / pza",
    numericPrice: 240,
    notes: "Ideal para cafeterías, restaurantes y barberías.",
  },
  // --- PROMOCIONALES ---
  {
    id: "promo-1",
    category: "Promocionales",
    name: "Termo Insulado 20 oz Personalizado con DTF UV 3D",
    priceText: "$250 MXN / pza",
    numericPrice: 250,
    notes: "Acero inoxidable con tu logo en relieve 3D; mejora precio desde 12 pzas.",
  },
  {
    id: "promo-2",
    category: "Promocionales",
    name: "Taza Cerámica Personalizada con tu Logo",
    priceText: "$95 MXN / pza",
    numericPrice: 95,
    notes: "Acabado brillante o mate; taza mágica desde $130 MXN.",
  },
  {
    id: "promo-3",
    category: "Promocionales",
    name: "Libreta Curpiel Ejecutiva con Logo",
    priceText: "$175 MXN / pza",
    numericPrice: 175,
    notes: "Personalizada con DTF UV 3D para kits corporativos.",
  },
  {
    id: "promo-4",
    category: "Promocionales",
    name: "Pluma Metálica Personalizada con Logo",
    priceText: "$35 MXN / pza",
    numericPrice: 35,
    notes: "Pedido sugerido desde 25 piezas.",
  },
  // --- SOPORTE PC ---
  {
    id: "pc-1",
    category: "Soporte PC",
    name: "Formateo Limpio + Windows + Paquetería Básica",
    priceText: "$650 MXN",
    numericPrice: 650,
    notes: "Optimización de sistema, drivers y limpieza de virus en Col. Obrera.",
  },
  {
    id: "pc-2",
    category: "Soporte PC",
    name: "Instalación de Programas de Diseño / Arquitectura / Oficina",
    priceText: "$450 MXN",
    numericPrice: 450,
    notes: "Configuración lista para trabajar (licencias oficiales aparte).",
  },
  {
    id: "pc-3",
    category: "Soporte PC",
    name: "Actualización Física de SSD o Memoria RAM + Pasta Térmica",
    priceText: "$950 MXN",
    numericPrice: 950,
    notes: "Mano de obra + migración de sistema (hardware SSD/RAM se cotiza aparte).",
  },
];

const CATEGORY_KEYWORDS: { category: PriceCategory; pattern: RegExp }[] = [
  {
    category: "Páginas Web",
    pattern:
      /(web|landing|wordpress|shopify|tienda virtual|ecommerce|e-commerce|dominio|hosting|seo|página|pagina|mantenimiento|poliza|póliza)/i,
  },
  {
    category: "DTF UV",
    pattern: /(dtf uv|uv 3d|planilla uv|rigido|rígido|acrilico|acrílico|cristal)/i,
  },
  {
    category: "DTF Textil",
    pattern:
      /(dtf textil|playera|sudadera|hoodie|gorra|mandil|tote|bolsa|metro dtf|textil|prenda|uniforme)/i,
  },
  {
    category: "Impresión Digital",
    pattern:
      /(konica|minolta|tabloide|33x|33 x|120|couch[eé]|sulfatada|opalina|adhesivo|impresi[oó]n|volante|folleto|tr[ií]ptico|men[uú]|p[oó]ster|poster|carta|pliego)/i,
  },
  {
    category: "Diseño Gráfico",
    pattern:
      /(logo|logotipo|dise[nñ]o|manual|pantone|tarjeta|papeler[ií]a|vector|vectoriz|redes|post|branding|marca)/i,
  },
  {
    category: "Promocionales",
    pattern:
      /(termo|taza|vaso|cilindro|libreta|curpiel|pluma|bol[ií]grafo|usb|promocional|regalo)/i,
  },
  {
    category: "Soporte PC",
    pattern:
      /(pc|laptop|computadora|formateo|virus|ssd|ram|pasta t[eé]rmica|programa|office|adobe|autocad|licencia|soporte|mantenimiento|reparaci[oó]n)/i,
  },
];

export function detectPriceCategory(
  text: string,
  fallback: PriceCategory = "General"
): PriceCategory {
  for (const rule of CATEGORY_KEYWORDS) {
    if (rule.pattern.test(text)) return rule.category;
  }
  return fallback;
}

/**
 * Parses a pasted plain-text price list in flexible human formats:
 *   "DTF Textil metro - $280"
 *   "Gorra personalizada: 185 MXN (mínimo 6 pzas)"
 *   "## DTF UV" (optional section header)
 */
export function parseRawPriceList(rawText: string): PriceItem[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const items: PriceItem[] = [];
  let activeHeaderCategory: PriceCategory = "General";

  lines.forEach((line, index) => {
    // Check if line is a category header without any digits/price
    if (!/\d/.test(line) && line.length < 40) {
      const detected = detectPriceCategory(line, "General");
      if (detected !== "General") {
        activeHeaderCategory = detected;
      }
      return;
    }

    // Extract optional parenthetical notes
    let notes = "";
    const parenMatch = line.match(/\(([^)]+)\)/);
    let working = line;
    if (parenMatch) {
      notes = parenMatch[1].trim();
      working = line.replace(parenMatch[0], "").trim();
    }

    // Match price token like $2,500 MXN, $280/m, 195 pesos, Desde $1,200
    const priceRegex =
      /(desde\s+)?\$\s*[\d,]+(?:\.\d{1,2})?(?:\s*(?:mxn|pesos|\+\s*iva|\/\s*[a-zA-Záéíóú]+))?|[\d,]+(?:\.\d{1,2})?\s*(?:mxn|pesos|\+\s*iva)/i;
    const priceMatch = working.match(priceRegex);

    let name = working;
    let priceText = "Cotizar";
    let numericPrice: number | undefined;

    if (priceMatch) {
      priceText = priceMatch[0].trim();
      if (!priceText.startsWith("$") && !/^desde/i.test(priceText)) {
        priceText = `$${priceText}`;
      }
      if (!/mxn|iva/i.test(priceText)) {
        priceText = `${priceText} MXN`;
      }
      const numStr = priceMatch[0].replace(/[^0-9.]/g, "");
      const parsed = Number(numStr);
      if (Number.isFinite(parsed) && parsed > 0) {
        numericPrice = parsed;
      }

      name = working
        .replace(priceMatch[0], "")
        .replace(/^[\s\-–—•*:]+|[\s\-–—•*:]+$/g, "")
        .trim();
    } else {
      // Fallback split on - or :
      const parts = working.split(/\s*[:\-–—]\s*/);
      if (parts.length >= 2) {
        name = parts[0].replace(/^[\s•*]+/, "").trim();
        priceText = parts.slice(1).join(" - ").trim();
      }
    }

    if (!name) return;

    const category = detectPriceCategory(
      `${name} ${notes}`,
      activeHeaderCategory
    );

    items.push({
      id: `price-${Date.now()}-${index}`,
      category,
      name,
      priceText,
      numericPrice,
      notes: notes || undefined,
    });
  });

  return items;
}

/**
 * Queries the live price catalog when a customer asks the Assistant about prices.
 */
export function searchPriceCatalog(
  query: string,
  catalog: PriceItem[]
): { matches: PriceItem[]; isPriceIntent: boolean } {
  const q = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const isPriceIntent =
    /(precio|precios|cuesta|cuanto|costo|costos|cotiza|tarifa|lista|vale|paquete|valor|\$)/.test(
      q
    );

  // Tokenize meaningful search words (>2 chars)
  const stopWords = new Set([
    "que",
    "como",
    "cuanto",
    "cuesta",
    "precio",
    "precios",
    "costo",
    "costos",
    "vale",
    "una",
    "uno",
    "unos",
    "unas",
    "los",
    "las",
    "del",
    "para",
    "por",
    "con",
    "tienen",
    "tiene",
    "quiero",
    "saber",
    "hola",
    "lista",
    "cotizar",
  ]);
  const tokens = q
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  if (tokens.length === 0) {
    return {
      matches: isPriceIntent ? catalog.slice(0, 6) : [],
      isPriceIntent,
    };
  }

  const scored = catalog
    .map((item) => {
      const hay = `${item.category} ${item.name} ${item.notes ?? ""}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) {
          score += tok.length >= 4 ? 3 : 2;
        }
      }
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return {
    matches: scored.slice(0, 5).map((s) => s.item),
    isPriceIntent,
  };
}

export function formatPriceReplyForAssistant(matches: PriceItem[]): string {
  if (matches.length === 0) {
    return "Ese producto o volumen específico lo cotizamos a la medida. Escríbenos directo a WhatsApp (55 8393 8608) para que nuestro agente te atienda o te pase conmigo de inmediato.";
  }

  const lines = matches.map(
    (m) => `• ${m.name}: ${m.priceText}${m.notes ? ` (${m.notes})` : ""}`
  );
  return `Estos son nuestros precios vigentes:\n${lines.join("\n")}\n\nSi necesitas precio por volumen o una combinación especial, dale clic a WhatsApp y nuestro agente te cotiza al instante o te comunica con un asesor humano.`;
}
