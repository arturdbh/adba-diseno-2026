/* ============================================================
   ADBA CITY — Arquitectura Multisitio Independiente (adbadiseno.com)
   - 6 servicios reales + Asesor (SIN Kits, SIN Historias, SIN Lonas/Viniles).
   - Cada página es 100% independiente con su propia galería de fotos.
   ============================================================ */

export type CityStateId =
  | "web"
  | "impresion"
  | "uv"
  | "textil"
  | "marca"
  | "promocionales"
  | "soporte"
  | "asesor";

export type CityPlazaId = "ideas" | "transformaciones" | "crecimiento";

export interface ServicePhotoItem {
  src: string;
  title: string;
  caption: string;
}

export interface CityStateDefinition {
  id: CityStateId;
  name: string;
  shortName: string;
  momentLabel: string;
  subdomain: string;
  route: `/estados/${CityStateId}`;
  accent: string;
  glowRgba: string;
  question: string;
  heroHeadline: string;
  heroSubtitle: string;
  image: string;
  gallery: ServicePhotoItem[];
  realOfferings: {
    id: string;
    title: string;
    summary: string;
    highlight: string;
  }[];
  seoTitle: string;
  seoDescription: string;
}

export const CITY_STATES: Record<CityStateId, CityStateDefinition> = {
  web: {
    id: "web",
    name: "Páginas Web",
    shortName: "Web",
    momentLabel: "Presencia Digital",
    subdomain: "web.adbadiseno.com",
    route: "/estados/web",
    accent: "#7dd3fc",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿Quieres conseguir clientes?",
    heroHeadline: "Tu negocio generando clientes mientras trabajas.",
    heroSubtitle:
      "5 Paquetes Oficiales de Páginas Web en México con Dominio, Hosting y SSL incluidos, botón directo a WhatsApp y posicionamiento SEO en Google CDMX.",
    image: "/images/svc3d-web-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-web-1.jpg?v=3",
        title: "Sitios de Conversión + WhatsApp en Móvil y PC",
        caption: "Diseños oscuros o editoriales optimizados para celular con botón directo a WhatsApp.",
      },
      {
        src: "/images/svc3d-web-2.jpg?v=3",
        title: "Tiendas en Línea con Carrito y Pagos",
        caption: "E-Commerce moderno listo para cobrar con tarjeta, Mercado Pago y envíos a todo México.",
      },
      {
        src: "/images/svc3d-web-3.jpg?v=3",
        title: "Portales Corporativos + Asistente IA 24/7",
        caption: "Arquitectura web profesional con paneles interactivos y agente de inteligencia artificial.",
      },
    ],
    realOfferings: [
      {
        id: "web-paquetes",
        title: "5 Paquetes Oficiales de Páginas Web MX",
        summary:
          "Sitios responsivos ultra rápidos con Dominio, Hosting y certificado SSL incluidos desde el día uno.",
        highlight: "Servicio Estrella ADBA",
      },
      {
        id: "web-seo",
        title: "Posicionamiento SEO Google CDMX + WhatsApp",
        summary:
          "Arquitectura pensada para aparecer cuando tus clientes te buscan en Google y escribirte al instante.",
        highlight: "Captación orgánica 24/7",
      },
      {
        id: "web-asistente",
        title: "Asistente de Proyectos Integrado",
        summary:
          "Atiende dudas de tus clientes en todo momento y dirige cotizaciones calificadas a tu WhatsApp.",
        highlight: "Respuesta inmediata",
      },
    ],
    seoTitle: "Páginas Web en México y SEO CDMX | ADBA Diseño",
    seoDescription:
      "5 Paquetes Oficiales de Páginas Web en México con Dominio, Hosting, SSL, WhatsApp y SEO en Google CDMX.",
  },
  impresion: {
    id: "impresion",
    name: "Impresión Digital",
    shortName: "Impresión",
    momentLabel: "Konica Minolta 33–120 cm",
    subdomain: "impresion.adbadiseno.com",
    route: "/estados/impresion",
    accent: "#7dd3fc",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿Necesitas impresión a todo color hasta 120 cm?",
    heroHeadline: "Impresión Digital Konica Minolta de 33 hasta 120 cm a todo color.",
    heroSubtitle:
      "Producción láser de alta definición en prensa Konica Minolta desde carta y tabloide rebasado (33 × 48 cm) hasta pliegos panorámicos largos de 33 × 120 cm a todo color en couché, sulfatada, opalina y adhesivos.",
    image: "/images/svc3d-impresion-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-impresion-1.jpg?v=3",
        title: "Prensa Digital Konica Minolta hasta 33 × 120 cm",
        caption: "Alimentación de pliego largo a todo color ideal para menús desplegables y pósters.",
      },
      {
        src: "/images/svc3d-impresion-2.jpg?v=3",
        title: "Catálogos, Trípticos y Menús en Couché 300g",
        caption: "Fidelidad fotográfica CMYK frente y vuelta con acabados profesionales.",
      },
      {
        src: "/images/svc3d-impresion-3.jpg?v=3",
        title: "Pruebas de Color, Opalina y Etiquetas Adhesivas",
        caption: "Control exacto de color desde 1 prueba hasta tirajes urgentes en 24 horas hábiles.",
      },
    ],
    realOfferings: [
      {
        id: "imp-panoramico",
        title: "Formato Largo 33 × 120 cm a Todo Color",
        summary:
          "Impresión continua en prensa digital Konica Minolta para carteles largos, menús desplegables, cenefas, fajas y folletos panorámicos.",
        highlight: "Hasta 120 cm de largo",
      },
      {
        id: "imp-tabloide",
        title: "Tabloide Rebasado 33 × 48 cm & Dúplex",
        summary:
          "Impresión frente y vuelta con registro milimétrico en couché 150–300g, cartulina sulfatada, opalina y papel adhesivo.",
        highlight: "Alta definición CMYK",
      },
      {
        id: "imp-tirajes",
        title: "Tirajes Cortos, Urgentes y Papelería Comercial",
        summary:
          "Tarjetas de presentación, volantes, folletos, dipticos, trípticos, catálogos y etiquetas listas sin esperar placas de offset.",
        highlight: "Entrega rápida 24 horas hábiles",
      },
    ],
    seoTitle: "Impresión Digital Konica 33–120 cm CDMX | ADBA Diseño",
    seoDescription:
      "Impresión digital en prensa Konica Minolta de 33×48 cm hasta 33×120 cm a todo color en Col. Obrera, CDMX.",
  },
  uv: {
    id: "uv",
    name: "DTF UV",
    shortName: "DTF UV",
    momentLabel: "Relieve 3D",
    subdomain: "uv.adbadiseno.com",
    route: "/estados/uv",
    accent: "#bae6fd",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿Qué se llevan de tu marca?",
    heroHeadline: "Tu logo con relieve 3D en termos, tazas, plumas y rígidos.",
    heroSubtitle:
      "Estampado DTF UV con barniz brillante táctil sin calor ni planchado sobre termos de acero, tazas, plumas metálicas, vasos de cristal, madera y acrílico.",
    image: "/images/svc3d-uv-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-uv-1.jpg?v=3",
        title: "Relieve 3D con Barniz Brillante Resistente al Agua",
        caption: "Acabado táctil de alta adherencia sobre termos metálicos matte y superficies curvas.",
      },
      {
        src: "/images/svc3d-uv-2.jpg?v=3",
        title: "Cristal, Cerámica y Acero a Todo Color",
        caption: "Personalización profesional en vasos, tazas y cilindros sin calor ni planchado.",
      },
      {
        src: "/images/svc3d-uv-3.jpg?v=3",
        title: "Plumas Metálicas, Acrílico y Libretas Ejecutivas",
        caption: "Planillas DTF UV listas para aplicar o artículos terminados en 24 horas hábiles.",
      },
    ],
    realOfferings: [
      {
        id: "uv-termos",
        title: "DTF UV 3D en Termos, Tazas y Plumas",
        summary:
          "Se adhiere a metal, cristal, cerámica, madera y acrílico con barniz brillante de alto relieve.",
        highlight: "Entrega 24 horas hábiles en Col. Obrera",
      },
      {
        id: "uv-resistencia",
        title: "Alta Resistencia al Agua y Rasguños",
        summary:
          "Sin necesidad de calor ni planchado. Acabado duradero para uso rudo diario.",
        highlight: "Calidad industrial",
      },
      {
        id: "uv-planillas",
        title: "Por Pieza o Planillas DTF UV",
        summary:
          "Imprimimos tus planillas listas para aplicar o te entregamos los artículos ya terminados.",
        highlight: "Sin placas ni moldes",
      },
    ],
    seoTitle: "DTF UV 3D en Termos y Tazas CDMX | ADBA Diseño",
    seoDescription:
      "Estampado DTF UV con barniz brillante relieve 3D en termos, tazas, plumas, vasos, madera y acrílico en Col. Obrera, CDMX.",
  },
  textil: {
    id: "textil",
    name: "DTF Textil",
    shortName: "DTF Textil",
    momentLabel: "Ropa y Uniformes",
    subdomain: "textil.adbadiseno.com",
    route: "/estados/textil",
    accent: "#7dd3fc",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿Qué representa tu equipo?",
    heroHeadline: "Playeras, sudaderas y gorras que no se agrietan.",
    heroSubtitle:
      "DTF Textil con poliamida elástica de máxima durabilidad para prendas oscuras, blancas y de cualquier color en algodón 100%, poliéster y mezclilla.",
    image: "/images/svc3d-textil-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-textil-1.jpg?v=3",
        title: "Playeras Negras y Sudaderas en Alta Definición",
        caption: "Base blanca de alta opacidad y poliamida elástica que no se agrieta.",
      },
      {
        src: "/images/svc3d-textil-2.jpg?v=3",
        title: "Uniformes, Sudaderas y Marcas de Ropa",
        caption: "Tacto suave y resistencia real a decenas de lavadas en algodón o poliéster.",
      },
      {
        src: "/images/svc3d-textil-3.jpg?v=3",
        title: "Por Metro Lineal o Prenda Terminada",
        caption: "Transfer DTF listo para planchar o producción completa en playeras, gorras y mandiles.",
      },
    ],
    realOfferings: [
      {
        id: "textil-playeras",
        title: "Playeras Oscuras, Blancas y de Color HD",
        summary:
          "Colores súper brillantes con textura suave que soporta decenas de lavadas sin cuartearse.",
        highlight: "Algodón, poliéster y mezclilla",
      },
      {
        id: "textil-sudaderas",
        title: "Sudaderas y Gorras con tu Marca",
        summary:
          "Uniformes duraderos para cafeterías, negocios y marcas propias de ropa.",
        highlight: "Entrega 24 horas hábiles",
      },
      {
        id: "textil-metro",
        title: "Venta por Metro Lineal o Pieza Maquilada",
        summary:
          "Te entregamos el transfer listo para planchar o la prenda completamente terminada.",
        highlight: "Flexible para tu volumen",
      },
    ],
    seoTitle: "DTF Textil Playeras y Gorras CDMX | ADBA Diseño",
    seoDescription:
      "DTF Textil elástico para prendas negras, blancas y de colores en CDMX. Venta por metro lineal o pieza maquilada.",
  },
  marca: {
    id: "marca",
    name: "Diseño Gráfico",
    shortName: "Diseño",
    momentLabel: "Identidad Visual",
    subdomain: "marca.adbadiseno.com",
    route: "/estados/marca",
    accent: "#bae6fd",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿Cómo te recuerdan?",
    heroHeadline: "La gente forma una opinión antes de conocerte.",
    heroSubtitle:
      "Logotipos vectoriales modernos (AI, PDF, SVG, PNG), Manual de Marca con tipografía y Pantone, tarjetas de presentación mate/brillo, volantes, folletos y posts para redes.",
    image: "/images/svc3d-marca-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-marca-1.jpg?v=3",
        title: "Logotipos Vectoriales & Retícula Profesional",
        caption: "Archivos editables en AI, PDF, SVG y PNG 300 DPI listos para cualquier soporte.",
      },
      {
        src: "/images/svc3d-marca-2.jpg?v=3",
        title: "Manual de Marca, Tarjetas Mate/Brillo y Papelería",
        caption: "Identidad impresa con acabados táctiles y calibración Pantone exacta.",
      },
      {
        src: "/images/svc3d-marca-3.jpg?v=3",
        title: "Sistemas Visuales para Redes Sociales",
        caption: "Plantillas y campañas coherentes para Instagram, Facebook y anuncios.",
      },
    ],
    realOfferings: [
      {
        id: "marca-logo",
        title: "Logotipo Vectorial & Manual Pantone",
        summary:
          "Archivos editables (AI, PDF, SVG, PNG) listos para cualquier proceso de impresión o medio digital.",
        highlight: "Tu marca profesional",
      },
      {
        id: "marca-tarjetas",
        title: "Tarjetas Mate/Brillo & Papelería",
        summary:
          "Tarjetas de presentación, papelería corporativa, volantes y folletos con calidad de pre-prensa.",
        highlight: "Acabado impecable",
      },
      {
        id: "marca-redes",
        title: "Banners y Posts para Redes Sociales",
        summary:
          "Diseños publicitarios de alto impacto para Facebook e Instagram alineados a tu marca.",
        highlight: "Publicidad coherente",
      },
    ],
    seoTitle: "Diseño Gráfico, Logos y Pre-Prensa CDMX | ADBA Diseño",
    seoDescription:
      "Diseño de logotipos vectoriales, Manual de Marca con Pantone, tarjetas mate/brillo, volantes y redes en CDMX.",
  },
  promocionales: {
    id: "promocionales",
    name: "Promocionales",
    shortName: "Promos",
    momentLabel: "Regalos Corporativos",
    subdomain: "promos.adbadiseno.com",
    route: "/estados/promocionales",
    accent: "#7dd3fc",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿Qué regalos representan tu marca?",
    heroHeadline: "Artículos promocionales que tus clientes sí conservan.",
    heroSubtitle:
      "Catálogo corporativo personalizado con tu logo: termos insulados de acero inoxidable, tazas cerámicas y mágicas, vasos ejecutivos, libretas de curpiel, bolígrafos de aluminio, cilindros y USBs.",
    image: "/images/svc3d-promos-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-promos-1.jpg?v=3",
        title: "Kits Corporativos Ejecutivos Personalizados",
        caption: "Termos insulados, libretas curpiel, plumas metálicas y USBs con tu marca.",
      },
      {
        src: "/images/svc3d-promos-2.jpg?v=3",
        title: "Termos Insulados Matte & Acero Inoxidable",
        caption: "Regalos corporativos de uso diario que mantienen tu marca presente.",
      },
      {
        src: "/images/svc3d-promos-3.jpg?v=3",
        title: "Plumas de Aluminio, Acrílicos y Regalos por Volumen",
        caption: "Precios preferenciales por mayoreo con entrega rápida en CDMX.",
      },
    ],
    realOfferings: [
      {
        id: "promo-termos",
        title: "Termos Insulados, Vasos y Cilindros",
        summary:
          "Termos de acero inoxidable y vasos ejecutivos personalizados con grabado o DTF UV 3D.",
        highlight: "Los más solicitados",
      },
      {
        id: "promo-tazas",
        title: "Tazas Cerámicas y Tazas Mágicas",
        summary:
          "Impresión vibrante ideal para oficinas, regalos corporativos y campañas de marca.",
        highlight: "Entrega rápida 24 horas hábiles",
      },
      {
        id: "promo-ejecutivo",
        title: "Libretas Curpiel, Plumas de Aluminio y USBs",
        summary:
          "Artículos ejecutivos elegantes que refuerzan tu presencia en cada junta o entrega.",
        highlight: "Precios por volumen",
      },
    ],
    seoTitle: "Artículos Promocionales CDMX | ADBA Diseño",
    seoDescription:
      "Termos de acero, tazas cerámicas y mágicas, libretas curpiel, plumas de aluminio, cilindros y USBs con tu logo en CDMX.",
  },
  soporte: {
    id: "soporte",
    name: "Soporte PC",
    shortName: "Soporte PC",
    momentLabel: "Software y Hardware",
    subdomain: "pc.adbadiseno.com",
    route: "/estados/soporte",
    accent: "#7dd3fc",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿Tu computadora está lenta o le faltan programas?",
    heroHeadline: "Reparación, programas y velocidad real para tu PC.",
    heroSubtitle:
      "Instalación de programas de diseño, arquitectura y oficina, licencias, formateo limpio de sistema operativo, limpieza de virus y actualización de disco SSD, memoria RAM y pasta térmica.",
    image: "/images/svc3d-soporte-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-soporte-1.jpg?v=3",
        title: "Upgrade SSD NVMe, RAM y Mantenimiento Preventivo",
        caption: "Aceleración real de arranque, limpieza interna y cambio de pasta térmica.",
      },
      {
        src: "/images/svc3d-soporte-2.jpg?v=3",
        title: "Diagnóstico de Hardware y Placas Madre",
        caption: "Revisión técnica precisa para laptops y estaciones de trabajo.",
      },
      {
        src: "/images/svc3d-soporte-3.jpg?v=3",
        title: "Estaciones Optimizadas para Diseño y Arquitectura",
        caption: "Formateo limpio, paquetería lista para trabajar y eliminación de virus.",
      },
    ],
    realOfferings: [
      {
        id: "pc-programas",
        title: "Programas de Diseño, Arquitectura y Oficina",
        summary:
          "Instalación y configuración lista para trabajar con licencias y estabilidad garantizada.",
        highlight: "Listo para producir",
      },
      {
        id: "pc-formateo",
        title: "Formateo Limpio y Limpieza de Virus",
        summary:
          "Instalación limpia de sistema operativo, respaldos y eliminación profunda de malware.",
        highlight: "Recupera velocidad",
      },
      {
        id: "pc-upgrade",
        title: "Upgrade de Disco SSD, Memoria RAM y Pasta Térmica",
        summary:
          "Acelera computadoras lentas y evita sobrecalentamientos con mantenimiento preventivo.",
        highlight: "Servicio rápido CDMX",
      },
    ],
    seoTitle: "Soporte Técnico PC y Programas CDMX | ADBA Diseño",
    seoDescription:
      "Instalación de programas de diseño, arquitectura y oficina, formateo, limpieza de virus y upgrade SSD/RAM en Col. Obrera, CDMX.",
  },
  asesor: {
    id: "asesor",
    name: "Asesor",
    shortName: "Asesor",
    momentLabel: "Orientación",
    subdomain: "asesor.adbadiseno.com",
    route: "/estados/asesor",
    accent: "#7dd3fc",
    glowRgba: "rgba(125,211,252, 0.14)",
    question: "¿No sabes por dónde empezar?",
    heroHeadline: "Cuéntanos tu idea. Te mostramos el camino.",
    heroSubtitle:
      "Describe tu negocio en una frase para recibir tu diagnóstico inmediato y atención directa en WhatsApp 55 8393 8608.",
    image: "/images/svc3d-asesor-1.jpg?v=3",
    gallery: [
      {
        src: "/images/svc3d-asesor-1.jpg?v=3",
        title: "Atención Directa en Col. Obrera, CDMX",
        caption: "Orientación clara en diseño, web, impresión Konica Minolta y DTF.",
      },
      {
        src: "/images/svc3d-marca-2.jpg?v=3",
        title: "Revisión Técnica de Archivos Sin Costo",
        caption: "Validamos vectores AI, PDF, SVG o PNG 300 DPI antes de producir.",
      },
      {
        src: "/images/svc3d-web-3.jpg?v=3",
        title: "Agente WhatsApp 24/7 + Escalación Humana",
        caption: "Respuestas al instante y pase directo con Artur para pedidos especiales.",
      },
    ],
    realOfferings: [
      {
        id: "asesor-diagnostico",
        title: "Diagnóstico Instantáneo",
        summary:
          "Prioridades claras en Diseño, DTF UV, DTF Textil, Promocionales, Web y Soporte PC.",
        highlight: "Sin formularios largos",
      },
      {
        id: "asesor-whatsapp",
        title: "Atención Humana por WhatsApp",
        summary:
          "Conversación directa con nuestro taller en Col. Obrera, CDMX (55 8393 8608).",
        highlight: "Respuesta rápida",
      },
    ],
    seoTitle: "Asesor de Proyectos y Cotización | ADBA Diseño",
    seoDescription:
      "Describe tu negocio y recibe una recomendación clara en diseño, DTF, promocionales y páginas web.",
  },
};

export const CITY_STATES_LIST: CityStateDefinition[] = [
  CITY_STATES.marca,
  CITY_STATES.web,
  CITY_STATES.impresion,
  CITY_STATES.uv,
  CITY_STATES.textil,
  CITY_STATES.promocionales,
  CITY_STATES.soporte,
  CITY_STATES.asesor,
];

export interface CityRoutePath {
  id: string;
  goal: string;
  subtitle: string;
  accent: string;
  stops: { label: string; stateId: CityStateId }[];
  primaryDestination: `/estados/${CityStateId}`;
}

export const CITY_ROUTES: CityRoutePath[] = [
  {
    id: "mas-clientes",
    goal: "Quiero conseguir más clientes",
    subtitle: "Aparece en Google CDMX y convierte visitas en mensajes de WhatsApp.",
    accent: "#56b4e9",
    stops: [
      { label: "Páginas Web", stateId: "web" },
      { label: "Diseño Gráfico", stateId: "marca" },
      { label: "Asesor", stateId: "asesor" },
    ],
    primaryDestination: "/estados/web",
  },
  {
    id: "promocionarme",
    goal: "Quiero personalizar productos con mi logo",
    subtitle: "Pon tu marca en termos, tazas, plumas, playeras y regalos corporativos.",
    accent: "#e11d74",
    stops: [
      { label: "DTF UV", stateId: "uv" },
      { label: "Promocionales", stateId: "promocionales" },
      { label: "DTF Textil", stateId: "textil" },
    ],
    primaryDestination: "/estados/uv",
  },
  {
    id: "verme-profesional",
    goal: "Quiero verme más profesional",
    subtitle: "Eleva el valor percibido de tu negocio ante cada cliente.",
    accent: "#6bb34a",
    stops: [
      { label: "Diseño Gráfico", stateId: "marca" },
      { label: "DTF Textil", stateId: "textil" },
      { label: "Promocionales", stateId: "promocionales" },
    ],
    primaryDestination: "/estados/marca",
  },
  {
    id: "optimizar-equipo",
    goal: "Necesito web y optimizar mis PCs",
    subtitle: "Sitio web veloz con SEO más mantenimiento, programas y SSD/RAM para tus equipos.",
    accent: "#7c3aed",
    stops: [
      { label: "Páginas Web", stateId: "web" },
      { label: "Soporte PC", stateId: "soporte" },
      { label: "Asesor", stateId: "asesor" },
    ],
    primaryDestination: "/estados/soporte",
  },
];

/* ============================================================
   MI PROYECTO ADBA — CUADERNO PERSISTENTE
   ============================================================ */
export interface ProjectNotebookItem {
  id: string;
  title: string;
  stateId: CityStateId;
  stateName: string;
  addedAt: string;
}

export interface ProjectNotebookState {
  projectName: string;
  businessType: string;
  items: ProjectNotebookItem[];
}

const NOTEBOOK_KEY = "adba_project_notebook_v1";
export const NOTEBOOK_EVENT = "adba:notebook-updated";

const DEFAULT_NOTEBOOK: ProjectNotebookState = {
  projectName: "",
  businessType: "Mi Negocio",
  items: [],
};

export function loadProjectNotebook(): ProjectNotebookState {
  if (typeof window === "undefined") return DEFAULT_NOTEBOOK;
  try {
    const raw = window.localStorage.getItem(NOTEBOOK_KEY);
    if (!raw) return DEFAULT_NOTEBOOK;
    const parsed = JSON.parse(raw) as Partial<ProjectNotebookState>;
    return {
      projectName: parsed.projectName || "",
      businessType: parsed.businessType || "Mi Negocio",
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return DEFAULT_NOTEBOOK;
  }
}

export function saveProjectNotebook(next: ProjectNotebookState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(NOTEBOOK_EVENT, { detail: next }));
  } catch {
    // ignore storage limits
  }
}

export function toggleNotebookItem(
  item: Omit<ProjectNotebookItem, "addedAt">
): ProjectNotebookState {
  const current = loadProjectNotebook();
  const exists = current.items.some((i) => i.id === item.id);
  const next: ProjectNotebookState = {
    ...current,
    items: exists
      ? current.items.filter((i) => i.id !== item.id)
      : [...current.items, { ...item, addedAt: new Date().toISOString() }],
  };
  saveProjectNotebook(next);
  return next;
}

export function setNotebookBusinessType(
  businessType: string
): ProjectNotebookState {
  const current = loadProjectNotebook();
  const next: ProjectNotebookState = { ...current, businessType };
  saveProjectNotebook(next);
  return next;
}

export function setNotebookProjectName(
  projectName: string
): ProjectNotebookState {
  const current = loadProjectNotebook();
  const next: ProjectNotebookState = { ...current, projectName };
  saveProjectNotebook(next);
  return next;
}

export function clearProjectNotebook(): ProjectNotebookState {
  const next: ProjectNotebookState = {
    projectName: "",
    businessType: "Mi Negocio",
    items: [],
  };
  saveProjectNotebook(next);
  return next;
}
