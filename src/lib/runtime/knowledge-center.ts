/* ============================================================
   BUSINESS KNOWLEDGE CENTER & EXPERIENCE MEMORY RUNTIME
   Captures real customer questions into governed drafts,
   surfaces high-frequency content proposals (FAQ / SEO / Social),
   and stores strategic Lessons Learned.
   ============================================================ */

export type KnowledgeStatus =
  | "draft"
  | "review"
  | "approved"
  | "published"
  | "archived";

export type KnowledgeLevel = "operativo" | "comercial" | "estrategico";

export interface KnowledgeItem {
  id: string;
  category: string;
  level: KnowledgeLevel;
  status: KnowledgeStatus;
  question: string;
  answer: string;
  frequency: number;
  knowledgeScore: number;
  sourceChannel: string;
  nextReviewLabel: string;
  proposalTriggered: boolean;
}

export interface LessonLearned {
  id: string;
  category: string;
  title: string;
  whatHappened: string;
  whyItHappened: string;
  decisionTaken: string;
  measuredResult: string;
}

const INITIAL_KNOWLEDGE: KnowledgeItem[] = [
  {
    id: "kn-dtf-vs-sub",
    category: "DTF UV",
    level: "comercial",
    status: "published",
    question: "¿Cuál es la diferencia entre DTF UV y sublimación?",
    answer:
      "La sublimación requiere recubrimiento poliéster especial y superficies claras; el DTF UV se adhiere con relieve táctil 3D sobre cualquier termo oscuro, acero, vidrio o acrílico con resistencia inmediata al agua.",
    frequency: 54,
    knowledgeScore: 96,
    sourceChannel: "WhatsApp",
    nextReviewLabel: "Marzo 2027",
    proposalTriggered: true,
  },
  {
    id: "kn-file-prep",
    category: "Producción",
    level: "operativo",
    status: "published",
    question: "¿Cómo evitar retrasos por archivos de diseño mal preparados?",
    answer:
      "Solicitar PDF/AI/SVG en curvas o PNG sin fondo a 300 DPI desde el primer mensaje. Ofrecer pre-validación gratuita en el sitio redujo 42% los retrabajos de taller.",
    frequency: 38,
    knowledgeScore: 91,
    sourceChannel: "Taller",
    nextReviewLabel: "Febrero 2027",
    proposalTriggered: true,
  },
  {
    id: "kn-impresion-konica",
    category: "Impresión",
    level: "comercial",
    status: "published",
    question: "¿Qué formatos maneja la impresión digital Konica Minolta?",
    answer:
      "Impresión láser profesional a todo color desde tabloide 33×48 cm hasta banner extendido 33×120 cm en couché, opalina, sulfatada y papel adhesivo.",
    frequency: 34,
    knowledgeScore: 93,
    sourceChannel: "Sitio Web",
    nextReviewLabel: "Abril 2027",
    proposalTriggered: false,
  },
  {
    id: "kn-cafe-pack",
    category: "Ventas",
    level: "estrategico",
    status: "published",
    question: "¿Qué necesita realmente alguien que va a abrir una cafetería?",
    answer:
      "No cotizar piezas aisladas. Proponer el paquete completo: Logotipo vectorial, menús y tarjetas en Konica Minolta, playeras/mandiles/gorras en DTF Textil, termos y tazas en DTF UV y Página Web con WhatsApp.",
    frequency: 49,
    knowledgeScore: 98,
    sourceChannel: "WhatsApp",
    nextReviewLabel: "Marzo 2027",
    proposalTriggered: true,
  },
];

export const INITIAL_LESSONS_LEARNED: LessonLearned[] = [
  {
    id: "les-01",
    category: "Ventas & Web",
    title: "Enfocar portada en resultados eleva contactos de Diseño Web",
    whatHappened:
      "La tasa de consulta en páginas web subió 4× frente a catálogos genéricos.",
    whyItHappened:
      "Los clientes buscaban 'vender más en internet' y 'verse profesionales', no términos técnicos como hosting o frameworks.",
    decisionTaken:
      "Cambiar el Hero principal a preguntas de negocio ('¿Qué estás construyendo hoy?') y mostrar paquetes por giro.",
    measuredResult: "+38% tiempo en sitio y mayor calidad de cotizaciones.",
  },
  {
    id: "les-02",
    category: "Producción & DTF",
    title: "Mostrar antes y después + tiempos claros acelera cierre en DTF UV",
    whatHappened:
      "Disminuyeron las preguntas repetitivas sobre durabilidad y tiempos de entrega.",
    whyItHappened:
      "El cliente teme que el estampado se despegue al lavar o que no llegue a su evento.",
    decisionTaken:
      "Destacar resistencia al agua, entrega 24–72h y prueba digital gratuita en el cotizador.",
    measuredResult: "Cierres en WhatsApp en menos de 20 minutos promedio.",
  },
];

const STORAGE_KEY = "adba_business_knowledge_v1";

export function loadBusinessKnowledge(): KnowledgeItem[] {
  if (typeof window === "undefined") return INITIAL_KNOWLEDGE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_KNOWLEDGE;
    const parsed = JSON.parse(raw) as KnowledgeItem[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_KNOWLEDGE;
  } catch {
    return INITIAL_KNOWLEDGE;
  }
}

export function saveBusinessKnowledge(items: KnowledgeItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage limits
  }
}

/**
 * Automatic Knowledge Capture Flywheel:
 * Captures customer questions from ADBA Assistant as governed Drafts
 * or increments frequency if already known.
 */
export function captureCustomerQuestion(
  question: string,
  category = "Ventas"
): KnowledgeItem[] {
  const current = loadBusinessKnowledge();
  const normalized = question.trim().toLowerCase();
  const existingIdx = current.findIndex(
    (k) => k.question.toLowerCase() === normalized
  );

  let updated: KnowledgeItem[];
  if (existingIdx >= 0) {
    updated = current.map((item, idx) =>
      idx === existingIdx
        ? {
            ...item,
            frequency: item.frequency + 1,
            proposalTriggered: item.frequency + 1 >= 25,
          }
        : item
    );
  } else {
    const draft: KnowledgeItem = {
      id: `kn-${Date.now().toString(36)}`,
      category,
      level: "comercial",
      status: "draft",
      question: question.trim(),
      answer: "Pendiente de validación y respuesta oficial por el equipo ADBA.",
      frequency: 1,
      knowledgeScore: 60,
      sourceChannel: "Asesoría Web",
      nextReviewLabel: "Próxima revisión",
      proposalTriggered: false,
    };
    updated = [draft, ...current];
  }

  saveBusinessKnowledge(updated);
  return updated;
}
