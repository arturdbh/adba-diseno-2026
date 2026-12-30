import {
  BusinessBlueprint,
  ConfiguratorProductId,
  HeroId,
  HeroVariantData,
  LiveEvent,
  PortfolioItem,
  SeasonEventId,
  StoryId,
  UniverseData,
} from "./types";

/* ============================================================
   LIVE EVENTS CATALOG (Capa 4 / LiveEventDirector)
   ============================================================ */
export const LIVE_EVENTS: Record<SeasonEventId, LiveEvent> = {
  normal: {
    id: "normal",
    name: "Temporada Estudio",
    badge: "ADBA AD",
    narrativeHook: "Publicidad, impresión digital, DTF y páginas web en CDMX.",
    activeTheme: "creator",
    spotlight: "dtf_uv",
  },
  buen_fin: {
    id: "buen_fin",
    name: "Evento Buen Fin",
    badge: "EDICIÓN BUEN FIN",
    narrativeHook: "Escala tu producción impresa y digital con promociones de temporada.",
    activeTheme: "industrial",
    spotlight: "dtf_uv",
    promoCallout: "Promoción en lonas, DTF UV y artículos promocionales por volumen",
  },
  navidad: {
    id: "navidad",
    name: "Edición Navidad",
    badge: "TEMPORADA NAVIDEÑA",
    narrativeHook: "Regalos corporativos con tu logo: termos, tazas, libretas y plumas.",
    activeTheme: "luxury",
    spotlight: "dtf_uv",
    promoCallout: "Termos insulados, tazas y libretas de curpiel personalizadas con entrega rápida",
  },
  aniversario: {
    id: "aniversario",
    name: "Aniversario ADBA",
    badge: "ANIVERSARIO ADBA",
    narrativeHook: "Celebramos contigo con condiciones especiales en web y producción.",
    activeTheme: "neon",
    spotlight: "web",
    promoCallout: "Dominio, Hosting y SSL incluidos en nuestros 5 Paquetes Oficiales Web",
  },
  lanzamiento_web: {
    id: "lanzamiento_web",
    name: "Impulso Digital",
    badge: "PÁGINAS WEB MÉXICO",
    narrativeHook: "Lleva tu negocio a Google y convierte visitas en mensajes de WhatsApp.",
    activeTheme: "creator",
    spotlight: "web",
    promoCallout: "5 Paquetes Oficiales de Páginas Web con Dominio, Hosting y SSL incluidos",
  },
};

/* ============================================================
   5 LIVING HERO VARIANTS (100% Real ADBA ad Products)
   ============================================================ */
export const HERO_VARIANTS: Record<HeroId, HeroVariantData> = {
  dtf_uv: {
    id: "dtf_uv",
    eyebrow: "ESTAMPADO RÍGIDO 3D · DTF UV",
    headline: "Tu logo en termos y vasos con relieve 3D",
    accentWord: "indestructible.",
    subheadline:
      "Estampado DTF UV con barniz brillante táctil sin calor ni planchado sobre termos metálicos, vasos de cristal, tazas, madera y acrílico.",
    image: "/images/hero-dtf-uv.jpg",
    smartObject: {
      name: "DTF UV · Termos, Vasos y Rígidos 3D",
      category: "ESTAMPADO RÍGIDO 3D",
      storyStage:
        "Estampamos tu logo en termos de acero, vasos de cristal, tazas, madera y acrílico con barniz brillante en relieve 3D resistente al agua, alcohol y rasguños.",
      detailsStage: {
        technique: "DTF UV con barniz brillante de alto relieve 3D (sin calor)",
        turnaround: "24 horas hábiles en Col. Obrera, CDMX",
        minOrder: "Desde 12 piezas o planillas por metro",
        highlight: "Resistente al agua, alcohol y rasguños",
      },
      quotePreset: {
        productKey: "termo_dtf_uv",
        startingPrice: "Cotización personalizada",
      },
    },
    metrics: [
      { label: "Superficies", value: "Metal · Cristal · Madera · Acrílico" },
      { label: "Acabado", value: "Barniz relieve 3D" },
      { label: "Entrega", value: "24 – 48h hábiles" },
    ],
  },
  dtf_textil: {
    id: "dtf_textil",
    eyebrow: "ESTAMPADO EN ROPA · DTF TEXTIL",
    headline: "Playeras, sudaderas y gorras con color",
    accentWord: "vibrante.",
    subheadline:
      "DTF Textil para prendas oscuras y claras en algodón 100%, poliéster y mezclilla. Textura suave y colores vivos que no se agrietan con las lavadas.",
    image: "/images/hero-dtf-textil.jpg",
    smartObject: {
      name: "DTF Textil · Playeras, Sudaderas y Gorras",
      category: "ESTAMPADO EN ROPA",
      storyStage:
        "Impresión digital sobre film transferible con poliamida elástica. Ideal para uniformes, marcas de ropa y eventos, disponible por metro lineal o pieza maquilada.",
      detailsStage: {
        technique: "DTF Textil elástico para prendas oscuras y claras",
        turnaround: "24 horas hábiles en Col. Obrera, CDMX",
        minOrder: "Venta por metro lineal o pieza maquilada",
        highlight: "No se agrieta al estirar ni con decenas de lavadas",
      },
      quotePreset: {
        productKey: "playera_dtf_textil",
        startingPrice: "Metro lineal o pieza maquilada",
      },
    },
    metrics: [
      { label: "Durabilidad", value: "No se agrieta al lavar" },
      { label: "Telas", value: "Algodón · Poliéster · Mezclilla" },
      { label: "Modalidad", value: "Metro lineal o maquila" },
    ],
  },
  branding: {
    id: "branding",
    eyebrow: "DISEÑO GRÁFICO & BRANDING",
    headline: "Identidad profesional que hace destacar tu",
    accentWord: "negocio.",
    subheadline:
      "Logotipos vectoriales modernos (AI, PDF, SVG, PNG), Manual de Marca con tipografía y Pantone, tarjetas mate/brillo, volantes, folletos y posts para redes.",
    image: "/images/hero-branding.jpg",
    smartObject: {
      name: "Diseño Gráfico · Logo, Tarjetas y Papelería",
      category: "DISEÑO GRÁFICO & BRANDING",
      storyStage:
        "Desarrollamos tu identidad visual completa con archivos vectoriales editables listos para imprenta, gran formato, DTF y redes sociales.",
      detailsStage: {
        technique: "Vectores editables (AI, PDF, SVG, PNG) + Manual de Marca Pantone",
        turnaround: "Entregas rápidas y pruebas digitales previas",
        minOrder: "Logotipo, papelería, volantes o kit completo",
        highlight: "Tarjetas con acabado mate o brillo + artes para redes",
      },
      quotePreset: {
        productKey: "termo_dtf_uv",
        startingPrice: "Cotiza tu diseño a medida",
      },
    },
    metrics: [
      { label: "Archivos", value: "AI · PDF · SVG · PNG" },
      { label: "Papelería", value: "Tarjetas · Volantes · Folletos" },
      { label: "Digital", value: "Banners y posts redes" },
    ],
  },
  printing: {
    id: "printing",
    eyebrow: "IMPRESIÓN DIGITAL & GRAN FORMATO",
    headline: "Lonas, viniles y Roll-Ups que resisten el",
    accentWord: "clima.",
    subheadline:
      "Lonas reforzadas de 13oz y 18oz con bastilla y ojal, vinil autoadhesivo brillante o mate con suaje, vinil microperforado para ventanas/autos y banners Roll-Up.",
    image: "/images/hero-printing.jpg",
    smartObject: {
      name: "Impresión Digital · Lonas 13oz/18oz y Vinil",
      category: "GRAN FORMATO",
      storyStage:
        "Impresión plotter con tintas solventes y ecosolventes de alta resistencia UV que no se desvanecen con el sol o la lluvia, más tabloides y folletos.",
      detailsStage: {
        technique: "Lonas 13oz/18oz con bastilla y ojal + Vinil adhesivo y microperforado",
        turnaround: "24 horas hábiles en Col. Obrera, CDMX",
        minOrder: "Desde 1 m² o banner Roll-Up",
        highlight: "Tintas resistentes al sol y lluvia + suaje en vinil",
      },
      quotePreset: {
        productKey: "lona_espectacular",
        startingPrice: "Desde $145 MXN / m²",
      },
    },
    metrics: [
      { label: "Lonas", value: "13oz y 18oz con ojillos" },
      { label: "Viniles", value: "Adhesivo · Microperforado" },
      { label: "Exhibición", value: "Banners Roll-Up · Tabloides" },
    ],
  },
  web: {
    id: "web",
    eyebrow: "SERVICIO ESTRELLA · PÁGINAS WEB EN MÉXICO",
    headline: "Páginas web modernas diseñadas para",
    accentWord: "vender más.",
    subheadline:
      "5 Paquetes Oficiales en México con Dominio, Hosting y SSL incluidos. Diseño responsivo ultra rápido, Asistente de IA, botón a WhatsApp y SEO en Google CDMX.",
    image: "/images/hero-web.jpg",
    smartObject: {
      name: "Diseño de Páginas Web · 5 Paquetes Oficiales",
      category: "PÁGINAS WEB EN MÉXICO",
      storyStage:
        "Sitios rápidos y optimizados para celulares que convierten visitantes en clientes por WhatsApp, con posicionamiento SEO en Google.",
      detailsStage: {
        technique: "Diseño responsivo ultra rápido + Asistente IA + Botón WhatsApp",
        turnaround: "Entrega ágil llave en mano",
        minOrder: "5 Paquetes Oficiales en México",
        highlight: "Incluye Dominio, Hosting, SSL y SEO en Google CDMX",
      },
      quotePreset: {
        productKey: "sitio_web",
        startingPrice: "5 Paquetes Oficiales MX",
      },
    },
    metrics: [
      { label: "Incluye", value: "Dominio · Hosting · SSL" },
      { label: "Conversión", value: "Asistente IA + WhatsApp" },
      { label: "Visibilidad", value: "SEO Google CDMX" },
    ],
  },
};

/* ============================================================
   4 INTERACTIVE UNIVERSES (Internal Catalog Alignment — 100% Real)
   ============================================================ */
export const UNIVERSES: UniverseData[] = [
  {
    id: "crear-marca",
    code: "01",
    title: "DISEÑO GRÁFICO & BRANDING",
    objective: "Quiero un logo profesional, tarjetas, volantes y artes para redes.",
    tagline: "Logotipos vectoriales, Manual de Marca Pantone, tarjetas mate/brillo y folletos.",
    accent: "#eab308",
    heroAffinity: "branding",
    image: "/images/hero-branding.jpg",
    explorerPath: [
      {
        id: "marca-identidad",
        label: "Logotipo & Manual",
        subtitle: "Identidad visual profesional",
        description:
          "Diseñamos tu logotipo vectorial moderno y Manual de Marca con códigos tipográficos y Pantone.",
        highlights: [
          "Archivos editables AI, PDF, SVG y PNG listos para impresión",
          "Manual de Marca con códigos tipográficos y Pantone",
          "Listo para impresión digital, DTF y medios digitales",
        ],
        image: "/images/hero-branding.jpg",
        estimatedRange: "Cotización a medida",
        deliveryTime: "Entrega rápida",
      },
      {
        id: "marca-papeleria",
        label: "Tarjetas & Volantes",
        subtitle: "Papelería corporativa y publicidad",
        description:
          "Tarjetas de presentación con acabados mate o brillo, volantes, folletos, tabloides y artes para redes sociales.",
        highlights: [
          "Tarjetas de presentación mate o brillo",
          "Volantes, folletos e impresión en tabloide",
          "Banners y posts listos para redes sociales",
        ],
        image: "/images/showcase-cafe-after.jpg",
        estimatedRange: "Cotización por millar o tiraje",
        deliveryTime: "24 – 48 horas hábiles",
      },
    ],
  },
  {
    id: "personalizar-productos",
    code: "02",
    title: "DTF UV, TEXTIL & PROMOCIONALES",
    objective: "Quiero termos, tazas, playeras, gorras, libretas o plumas con mi logo.",
    tagline: "DTF UV 3D, DTF Textil y artículos promocionales corporativos.",
    accent: "#22d3ee",
    heroAffinity: "dtf_uv",
    image: "/images/hero-dtf-uv.jpg",
    explorerPath: [
      {
        id: "pers-termos",
        label: "DTF UV (Termos & Vasos)",
        subtitle: "Estampado rígido 3D",
        description:
          "Barniz brillante en relieve 3D táctil sobre termos metálicos, vasos de cristal, tazas, madera y acrílico.",
        highlights: [
          "Sin calor ni planchado: barniz brillante con relieve 3D",
          "Alta resistencia al agua, alcohol y rasguños",
          "Ideal para termos de acero, vasos, tazas, madera y acrílico",
        ],
        image: "/images/hero-dtf-uv.jpg",
        estimatedRange: "Por pieza o metro",
        deliveryTime: "24 – 48 horas hábiles",
        configuratorKey: "termo_dtf_uv",
      },
      {
        id: "pers-textil",
        label: "DTF Textil (Ropa)",
        subtitle: "Playeras, sudaderas y gorras",
        description:
          "Colores súper brillantes con poliamida elástica para prendas oscuras y claras en algodón 100%, poliéster y mezclilla.",
        highlights: [
          "Para playeras, sudaderas y gorras de cualquier color",
          "No se agrieta al estirar ni con decenas de lavadas",
          "Venta por metro lineal o pieza maquilada",
        ],
        image: "/images/hero-dtf-textil.jpg",
        estimatedRange: "Metro lineal o pieza maquilada",
        deliveryTime: "24 – 48 horas hábiles",
        configuratorKey: "playera_dtf_textil",
      },
      {
        id: "pers-promo",
        label: "Artículos Promocionales",
        subtitle: "Regalos corporativos con tu logo",
        description:
          "Termos insulados de acero inoxidable, tazas cerámicas y mágicas, vasos ejecutivos, libretas de curpiel, bolígrafos de aluminio, cilindros y USBs.",
        highlights: [
          "Termos insulados térmicos con grabado o DTF UV",
          "Tazas mágicas, cerámicas y vasos ejecutivos",
          "Libretas ejecutivas de curpiel, plumas de aluminio, cilindros y USBs",
        ],
        image: "/images/showcase-cafe-after.jpg",
        estimatedRange: "Descuento por volumen",
        deliveryTime: "24 – 48 horas hábiles",
        configuratorKey: "termo_dtf_uv",
      },
    ],
  },
  {
    id: "produccion-impresa",
    code: "03",
    title: "IMPRESIÓN DIGITAL & LONAS",
    objective: "Necesito lonas, vinil para ventanas/autos, Roll-Ups o tabloides.",
    tagline: "Lonas 13oz y 18oz, vinil adhesivo/microperforado y banners desplegables.",
    accent: "#f97316",
    heroAffinity: "printing",
    image: "/images/hero-printing.jpg",
    explorerPath: [
      {
        id: "imp-lonas",
        label: "Lonas 13oz y 18oz",
        subtitle: "Publicidad exterior resistente",
        description:
          "Lonas publicitarias reforzadas con bastilla y ojal, impresas con tintas resistentes al sol y lluvia.",
        highlights: [
          "Lonas reforzadas de 13oz y 18oz con bastilla y ojal",
          "Tintas solventes y ecosolventes con alta resistencia UV",
          "Entrega rápida en 24 horas hábiles en Col. Obrera",
        ],
        image: "/images/hero-printing.jpg",
        estimatedRange: "Por m²",
        deliveryTime: "24 – 48 horas hábiles",
        configuratorKey: "lona_espectacular",
      },
      {
        id: "imp-vinil",
        label: "Vinil & Banners Roll-Up",
        subtitle: "Aparadores, autos y exposiciones",
        description:
          "Vinil autoadhesivo brillante o mate con suaje, vinil microperforado para aparadores y ventanas, y banners Roll-Up.",
        highlights: [
          "Vinil autoadhesivo brillante o mate con suaje",
          "Vinil microperforado para ventanas, locales y autos",
          "Banners desplegables Roll-Up y tabloides Konica Minolta",
        ],
        image: "/images/hero-printing.jpg",
        estimatedRange: "Por m² o pieza",
        deliveryTime: "24 – 48 horas hábiles",
        configuratorKey: "lona_espectacular",
      },
    ],
  },
  {
    id: "presencia-digital",
    code: "04",
    title: "PÁGINAS WEB & SOPORTE PC",
    objective: "Quiero una página web profesional en México o soporte para mis computadoras.",
    tagline: "5 Paquetes Oficiales Web con Dominio/Hosting/SSL y Soporte & Programas PC.",
    accent: "#a855f7",
    heroAffinity: "web",
    image: "/images/hero-web.jpg",
    explorerPath: [
      {
        id: "web-paquetes",
        label: "Diseño de Páginas Web",
        subtitle: "Servicio Estrella · 5 Paquetes en México",
        description:
          "Páginas web modernas de alta conversión con Dominio, Hosting, SSL, Asistente de IA, botón a WhatsApp y SEO en Google CDMX.",
        highlights: [
          "5 Paquetes Oficiales en México",
          "Dominio, Hosting y SSL incluidos",
          "Diseño responsivo ultra rápido + Asistente IA + WhatsApp + SEO",
        ],
        image: "/images/hero-web.jpg",
        estimatedRange: "5 Paquetes Oficiales",
        deliveryTime: "Entrega ágil",
        configuratorKey: "sitio_web",
      },
      {
        id: "pc-soporte",
        label: "Soporte & Programas PC",
        subtitle: "Reparación, software y actualización",
        description:
          "Instalación de programas de diseño, arquitectura y oficina, licencias, formateo limpio, limpieza de virus y actualización de SSD/RAM.",
        highlights: [
          "Instalación de programas de diseño, arquitectura y oficina",
          "Formateo, instalación limpia de SO y limpieza de virus",
          "Actualización de disco SSD, memoria RAM y pasta térmica",
        ],
        image: "/images/hero-web.jpg",
        estimatedRange: "Diagnóstico y servicio",
        deliveryTime: "Servicio rápido en CDMX",
      },
    ],
  },
];

/* ============================================================
   BUILD YOUR BUSINESS — 100% REAL ADBA ad DELIVERABLES ONLY
   ============================================================ */
export const BUSINESS_BLUEPRINTS: Record<StoryId, BusinessBlueprint> = {
  cafeteria: {
    storyId: "cafeteria",
    label: "Una Cafetería",
    shortTitle: "Cafetería o Barra de Café",
    questionEcho: "Armando tu paquete para Cafetería",
    narrativeTitle: "Haz que tu cafetería se vea profesional desde la calle hasta el celular",
    narrativeSummary:
      "Combinamos solo lo que producimos en nuestro taller de Col. Obrera: logotipo y papelería, playeras y gorras en DTF Textil, termos y tazas en DTF UV, lona o vinil microperforado para tu fachada y tu página web con WhatsApp.",
    image: "/images/showcase-cafe-after.jpg",
    beforePainPoints: [
      "Sin logotipo vectorial ni tarjetas o volantes para promocionar tu local",
      "Fachada poco visible sin lona ni vinil en ventanas",
      "Sin página web ni presencia en Google para clientes cercanos",
    ],
    afterTransformation: [
      "Logotipo profesional + tarjetas mate/brillo y volantes listos para entregar",
      "Playeras y gorras con DTF Textil + termos y tazas con relieve DTF UV 3D",
      "Lona 13oz/18oz, vinil microperforado en aparador y página web con SEO CDMX",
    ],
    timelineWeeks: "Entrega rápida en taller CDMX",
    deliverables: [
      {
        id: "cafe-logo",
        name: "Diseño Gráfico & Logotipo",
        category: "DISEÑO GRÁFICO",
        role: "Identidad visual",
        description:
          "Logotipo vectorial moderno (AI, PDF, SVG, PNG), Manual de Marca y artes para redes sociales.",
        unitEstimate: "Kit identidad",
        basePriceMxn: 3500,
        essential: true,
      },
      {
        id: "cafe-papeleria",
        name: "Tarjetas, Volantes & Folletos",
        category: "DISEÑO & IMPRESIÓN",
        role: "Promoción local",
        description:
          "Tarjetas de presentación mate o brillo + volantes y folletos impresos en alta definición.",
        unitEstimate: "Tiraje inicial",
        basePriceMxn: 1450,
        essential: true,
      },
      {
        id: "cafe-uniformes",
        name: "Playeras & Gorras DTF Textil",
        category: "DTF TEXTIL",
        role: "Imagen del equipo",
        description:
          "12 playeras y 6 gorras personalizadas en DTF Textil elástico que no se agrieta al lavar.",
        unitEstimate: "18 prendas",
        basePriceMxn: 3600,
        essential: true,
      },
      {
        id: "cafe-termos",
        name: "Termos & Tazas DTF UV 3D",
        category: "DTF UV / PROMOCIONALES",
        role: "Venta y fidelidad",
        description:
          "20 termos de acero o tazas cerámicas con tu logo en relieve 3D resistente al agua.",
        unitEstimate: "20 piezas",
        basePriceMxn: 4200,
        essential: false,
      },
      {
        id: "cafe-lona",
        name: "Lona 18oz & Vinil Microperforado",
        category: "IMPRESIÓN DIGITAL & LONAS",
        role: "Visibilidad en fachada",
        description:
          "Lona publicitaria reforzada con bastilla y ojal + vinil microperforado para aparador.",
        unitEstimate: "Kit fachada",
        basePriceMxn: 1950,
        essential: true,
      },
      {
        id: "cafe-web",
        name: "Página Web + WhatsApp & SEO",
        category: "PÁGINAS WEB",
        role: "Clientes desde Google",
        description:
          "Página web responsiva ultra rápida con Dominio, Hosting, SSL, Asistente IA y SEO en CDMX.",
        unitEstimate: "Paquete Web",
        basePriceMxn: 6900,
        essential: true,
      },
    ],
  },
  restaurant: {
    storyId: "restaurant",
    label: "Un Restaurante",
    shortTitle: "Restaurante o Local de Comida",
    questionEcho: "Armando tu paquete para Restaurante",
    narrativeTitle: "Atrae más comensales con buena fachada, uniformes y página web propia",
    narrativeSummary:
      "Integramos lona reforzada y vinil adhesivo para tu local, volantes/folletos promocionales, playeras y gorras en DTF Textil, vasos o tazas en DTF UV y tu página web conectada directo a WhatsApp.",
    image: "/images/hero-printing.jpg",
    beforePainPoints: [
      "Fachada poco llamativa para quienes pasan caminando o en auto",
      "Sin volantes, folletos ni banners para anunciar promociones del día",
      "Sin página web rápida para aparecer en Google y recibir pedidos por WhatsApp",
    ],
    afterTransformation: [
      "Lona reforzada 13oz/18oz, vinil microperforado y banner Roll-Up para tu entrada",
      "Playeras y gorras en DTF Textil duradero para todo tu equipo",
      "Página web con Dominio, Hosting, SSL y botón directo a WhatsApp",
    ],
    timelineWeeks: "Producción 24 horas hábiles en impresos",
    deliverables: [
      {
        id: "rest-brand",
        name: "Logotipo & Artes para Redes",
        category: "DISEÑO GRÁFICO",
        role: "Imagen del local",
        description:
          "Logotipo vectorial editable (AI, PDF, SVG, PNG), paleta Pantone y banners para redes sociales.",
        unitEstimate: "Kit diseño",
        basePriceMxn: 3500,
        essential: true,
      },
      {
        id: "rest-volantes",
        name: "Volantes, Folletos & Tabloides",
        category: "IMPRESIÓN DIGITAL",
        role: "Difusión en tu zona",
        description:
          "Impresión nítida en tabloide y volantes promocionales listos para repartir.",
        unitEstimate: "Paquete impreso",
        basePriceMxn: 1650,
        essential: true,
      },
      {
        id: "rest-uniformes",
        name: "Playeras & Gorras DTF Textil",
        category: "DTF TEXTIL",
        role: "Uniformidad del equipo",
        description:
          "20 playeras o sudaderas personalizadas en DTF Textil con colores vivos y textura suave.",
        unitEstimate: "20 prendas",
        basePriceMxn: 4200,
        essential: true,
      },
      {
        id: "rest-lona",
        name: "Lona 18oz + Banner Roll-Up",
        category: "IMPRESIÓN DIGITAL & LONAS",
        role: "Impacto exterior",
        description:
          "Lona reforzada con bastilla y ojillos + banner desplegable Roll-Up para promociones.",
        unitEstimate: "Kit gran formato",
        basePriceMxn: 2450,
        essential: true,
      },
      {
        id: "rest-vasos",
        name: "Vasos / Termos DTF UV 3D",
        category: "DTF UV",
        role: "Artículos con tu marca",
        description:
          "Estampado en relieve 3D sobre vasos de cristal, cilindros o termos metálicos.",
        unitEstimate: "24 piezas",
        basePriceMxn: 3800,
        essential: false,
      },
      {
        id: "rest-web",
        name: "Página Web + Botón WhatsApp",
        category: "PÁGINAS WEB",
        role: "Pedidos directos",
        description:
          "Sitio web moderno con Dominio, Hosting, SSL, mapa y posicionamiento SEO en CDMX.",
        unitEstimate: "Paquete Web",
        basePriceMxn: 6900,
        essential: true,
      },
    ],
  },
  medical: {
    storyId: "medical",
    label: "Un Consultorio o Clínica",
    shortTitle: "Consultorio o Despacho",
    questionEcho: "Armando tu paquete para Consultorio",
    narrativeTitle: "Proyecta seriedad y confianza desde el primer contacto con tu paciente",
    narrativeSummary:
      "Preparamos tu logotipo y papelería corporativa, tarjetas de presentación mate o brillo, vinil autoadhesivo o microperforado para cristales, artículos promocionales, página web con SEO y soporte para tus PCs.",
    image: "/images/hero-branding.jpg",
    beforePainPoints: [
      "Pacientes que no encuentran tu consultorio ni tus servicios en Google",
      "Tarjetas y papelería poco profesionales o sin identidad unificada",
      "Equipos de cómputo lentos o sin programas de oficina actualizados",
    ],
    afterTransformation: [
      "Logotipo profesional + Manual de Marca, tarjetas mate/brillo y folletos informativos",
      "Vinil adhesivo o microperforado para ventanas y puertas de cristal",
      "Página web con SEO en CDMX, WhatsApp y mantenimiento PC opcional",
    ],
    timelineWeeks: "Entregas ágiles en CDMX",
    deliverables: [
      {
        id: "med-brand",
        name: "Logotipo & Papelería Corporativa",
        category: "DISEÑO GRÁFICO",
        role: "Confianza profesional",
        description:
          "Diseño de logotipo vectorial, Manual de Marca con Pantone y papelería corporativa.",
        unitEstimate: "Identidad base",
        basePriceMxn: 3800,
        essential: true,
      },
      {
        id: "med-vinil",
        name: "Vinil Adhesivo / Microperforado",
        category: "IMPRESIÓN DIGITAL & LONAS",
        role: "Imagen en aparador y ventanas",
        description:
          "Vinil autoadhesivo brillante o mate con suaje y microperforado para cristales de acceso.",
        unitEstimate: "Kit cristales",
        basePriceMxn: 1800,
        essential: true,
      },
      {
        id: "med-tarjetas",
        name: "Tarjetas Mate/Brillo & Folletos",
        category: "DISEÑO & IMPRESIÓN",
        role: "Contacto directo",
        description:
          "Tarjetas de presentación con acabado mate o brillo + folletos informativos impresos.",
        unitEstimate: "Paquete papelería",
        basePriceMxn: 1450,
        essential: true,
      },
      {
        id: "med-promo",
        name: "Plumas, Libretas & Tazas con Logo",
        category: "PROMOCIONALES",
        role: "Recordación de marca",
        description:
          "Bolígrafos de aluminio, libretas ejecutivas de curpiel y tazas cerámicas personalizadas.",
        unitEstimate: "Kit promocional",
        basePriceMxn: 2950,
        essential: false,
      },
      {
        id: "med-web",
        name: "Página Web + SEO Google CDMX",
        category: "PÁGINAS WEB",
        role: "Citas por WhatsApp",
        description:
          "Sitio web responsivo con Dominio, Hosting, SSL, Asistente de IA y botón de WhatsApp.",
        unitEstimate: "Paquete Web",
        basePriceMxn: 6900,
        essential: true,
      },
      {
        id: "med-pc",
        name: "Soporte & Optimización PC",
        category: "SOPORTE & PROGRAMAS PC",
        role: "Cómputo al 100%",
        description:
          "Limpieza de virus, programas de oficina, formateo limpio o actualización de disco SSD/RAM.",
        unitEstimate: "Por equipo",
        basePriceMxn: 950,
        essential: false,
      },
    ],
  },
  corporate: {
    storyId: "corporate",
    label: "Una Empresa",
    shortTitle: "Empresa u Oficina",
    questionEcho: "Armando tu paquete Empresarial",
    narrativeTitle: "Un solo proveedor en CDMX para tu imagen, promocionales, web y soporte PC",
    narrativeSummary:
      "Centraliza tu diseño gráfico, uniformes DTF Textil, artículos promocionales ejecutivos (termos, libretas de curpiel, plumas de aluminio, USBs), banners Roll-Up, página web corporativa y mantenimiento de computadoras.",
    image: "/images/hero-web.jpg",
    beforePainPoints: [
      "Múltiples proveedores que no respetan los colores ni entregas rápidas",
      "Sitio web desactualizado que no genera prospectos por WhatsApp",
      "Computadoras lentas o sin paquetería de diseño/oficina actualizada",
    ],
    afterTransformation: [
      "Manual de Marca Pantone aplicado a tarjetas, lonas, Roll-Ups y uniformes",
      "Artículos promocionales ejecutivos (termos, libretas, plumas y USBs)",
      "Página web oficial con SEO + soporte técnico e instalación de programas PC",
    ],
    timelineWeeks: "Producción express 24 horas hábiles",
    deliverables: [
      {
        id: "corp-brand",
        name: "Branding & Papelería Corporativa",
        category: "DISEÑO GRÁFICO",
        role: "Identidad estandarizada",
        description:
          "Logotipo vectorial, Manual de Marca Pantone, tarjetas mate/brillo y banners para redes.",
        unitEstimate: "Kit corporativo",
        basePriceMxn: 4900,
        essential: true,
      },
      {
        id: "corp-uniformes",
        name: "Playeras & Sudaderas DTF Textil",
        category: "DTF TEXTIL",
        role: "Uniformes de equipo",
        description:
          "30 prendas personalizadas en DTF Textil de larga duración para algodón o poliéster.",
        unitEstimate: "30 prendas",
        basePriceMxn: 6300,
        essential: true,
      },
      {
        id: "corp-promo",
        name: "Promocionales Ejecutivos con Logo",
        category: "PROMOCIONALES / DTF UV",
        role: "Clientes y colaboradores",
        description:
          "Termos insulados DTF UV, libretas ejecutivas de curpiel, bolígrafos de aluminio y USBs.",
        unitEstimate: "30 piezas",
        basePriceMxn: 6900,
        essential: false,
      },
      {
        id: "corp-expo",
        name: "Banners Roll-Up & Lona 18oz",
        category: "IMPRESIÓN DIGITAL & LONAS",
        role: "Exposiciones y eventos",
        description:
          "2 banners desplegables Roll-Up + lona reforzada 18oz con bastilla y ojillos.",
        unitEstimate: "Kit expo",
        basePriceMxn: 3400,
        essential: false,
      },
      {
        id: "corp-web",
        name: "Página Web Oficial + IA & SEO",
        category: "PÁGINAS WEB",
        role: "Prospección 24/7",
        description:
          "Sitio web completo con Dominio, Hosting, SSL, Asistente IA y botón directo a WhatsApp.",
        unitEstimate: "Paquete Web",
        basePriceMxn: 9800,
        essential: true,
      },
      {
        id: "corp-pc",
        name: "Soporte Técnico & Programas PC",
        category: "SOPORTE & PROGRAMAS PC",
        role: "Equipos rápidos",
        description:
          "Instalación de programas de diseño, arquitectura y oficina, limpieza de virus y upgrade SSD/RAM.",
        unitEstimate: "Mantenimiento PC",
        basePriceMxn: 1400,
        essential: false,
      },
    ],
  },
  entrepreneur: {
    storyId: "entrepreneur",
    label: "Un Emprendimiento",
    shortTitle: "Nuevo Emprendimiento",
    questionEcho: "Armando tu paquete de Arranque",
    narrativeTitle: "Inicia tu negocio con imagen profesional sin gastar de más",
    narrativeSummary:
      "Todo lo esencial para empezar a vender desde el día uno: tu logotipo editable, tarjetas y volantes, tus primeras playeras o termos personalizados, lona de apertura y página web conectada a WhatsApp.",
    image: "/images/hero-dtf-textil.jpg",
    beforePainPoints: [
      "Empezar sin logo profesional ni tarjetas para recomendar tu negocio",
      "No saber qué imprimir primero para dar a conocer tu marca",
      "Depender solo de redes sin una página web profesional con tu dominio",
    ],
    afterTransformation: [
      "Logotipo vectorial editable (AI, PDF, SVG, PNG) + artes para redes sociales",
      "Tarjetas mate/brillo, volantes y lona publicitaria 13oz con entrega 24 horas hábiles",
      "Playeras DTF Textil o termos/tazas DTF UV + tu página web con WhatsApp",
    ],
    timelineWeeks: "Impresos listos en 24 horas hábiles",
    deliverables: [
      {
        id: "emp-logo",
        name: "Logotipo + Posts para Redes",
        category: "DISEÑO GRÁFICO",
        role: "Primera impresión sólida",
        description:
          "Logotipo vectorial moderno (AI, PDF, SVG, PNG), paleta de color y diseños para redes.",
        unitEstimate: "Kit inicio",
        basePriceMxn: 2900,
        essential: true,
      },
      {
        id: "emp-tarjetas",
        name: "Tarjetas & Volantes Impresos",
        category: "DISEÑO & IMPRESIÓN",
        role: "Publicidad directa",
        description:
          "Tarjetas de presentación mate o brillo + volantes promocionales a todo color.",
        unitEstimate: "Tiraje arranque",
        basePriceMxn: 1250,
        essential: true,
      },
      {
        id: "emp-merch",
        name: "Playeras DTF Textil o Termos UV",
        category: "DTF TEXTIL / DTF UV",
        role: "Marca visible",
        description:
          "12 playeras o sudaderas en DTF Textil, o 12 termos/tazas personalizadas con DTF UV 3D.",
        unitEstimate: "12 piezas",
        basePriceMxn: 2650,
        essential: false,
      },
      {
        id: "emp-lona",
        name: "Lona 13oz o Vinil Adhesivo",
        category: "IMPRESIÓN DIGITAL & LONAS",
        role: "Visibilidad inmediata",
        description:
          "Lona reforzada con bastilla y ojal o vinil autoadhesivo brillante/mate con suaje.",
        unitEstimate: "Gran formato",
        basePriceMxn: 750,
        essential: false,
      },
      {
        id: "emp-web",
        name: "Página Web de Arranque + WhatsApp",
        category: "PÁGINAS WEB",
        role: "Ventas 24/7",
        description:
          "Sitio web rápido con Dominio, Hosting, SSL y contacto directo a tu WhatsApp.",
        unitEstimate: "Paquete Web",
        basePriceMxn: 5900,
        essential: true,
      },
    ],
  },
};

/* ============================================================
   CURATED PORTFOLIO DATABASE (100% Real ADBA ad Services ONLY)
   ============================================================ */
export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: "proj-cafe-imagen",
    title: "Identidad, Termos & Web para Cafetería",
    client: "Cafetería de Especialidad · CDMX",
    category: "BRANDING",
    heroAffinity: "branding",
    storyAffinity: "cafeteria",
    image: "/images/showcase-cafe-after.jpg",
    summary:
      "Logotipo vectorial con Manual de Marca Pantone, tarjetas mate, termos de acero personalizados en DTF UV 3D, playeras en DTF Textil y página web con botón a WhatsApp.",
    deliverables: ["Logotipo Vectorial", "Tarjetas Mate", "Termos DTF UV", "Página Web"],
    impactMetric: "Imagen unificada en local y en Google",
  },
  {
    id: "proj-termos-uv",
    title: "Termos de Acero & Vasos · DTF UV 3D",
    client: "Lote Corporativo · CDMX",
    category: "DTF UV",
    heroAffinity: "dtf_uv",
    storyAffinity: "corporate",
    image: "/images/hero-dtf-uv.jpg",
    summary:
      "Personalización en serie sobre termos insulados de acero inoxidable, vasos de cristal y tazas cerámicas con barniz brillante en relieve 3D resistente al agua y rasguños.",
    deliverables: ["Termos Acero", "Vasos Cristal", "Relieve DTF UV 3D"],
    impactMetric: "Entrega en 48 horas hábiles en Col. Obrera",
  },
  {
    id: "proj-playeras-textil",
    title: "Playeras, Sudaderas & Gorras · DTF Textil",
    client: "Uniformes y Marca Local",
    category: "DTF TEXTIL",
    heroAffinity: "dtf_textil",
    storyAffinity: "entrepreneur",
    image: "/images/hero-dtf-textil.jpg",
    summary:
      "Estampado DTF Textil con poliamida elástica en prendas oscuras y claras de algodón 100% y poliéster. Colores vivos y tacto suave que no se agrieta con las lavadas.",
    deliverables: ["Playeras", "Sudaderas", "Gorras", "DTF Textil"],
    impactMetric: "Disponible por metro lineal o pieza maquilada",
  },
  {
    id: "proj-web-mexico",
    title: "Páginas Web en México con IA & SEO",
    client: "Empresas y Negocios en CDMX",
    category: "WEB",
    heroAffinity: "web",
    storyAffinity: "corporate",
    image: "/images/hero-web.jpg",
    summary:
      "Sitios web responsivos ultra rápidos con Dominio, Hosting y SSL incluidos, Asistente de IA integrado, botón directo a WhatsApp y posicionamiento SEO en Google.",
    deliverables: ["Dominio + Hosting + SSL", "Asistente IA", "WhatsApp", "SEO CDMX"],
    impactMetric: "5 Paquetes Oficiales listos para convertir",
  },
  {
    id: "proj-lonas-vinil",
    title: "Lonas 18oz, Vinil Microperforado & Roll-Up",
    client: "Comercios y Exposiciones · CDMX",
    category: "LONAS",
    heroAffinity: "printing",
    storyAffinity: "restaurant",
    image: "/images/hero-printing.jpg",
    summary:
      "Impresión gran formato en lona reforzada de 13oz y 18oz con bastilla y ojal, vinil autoadhesivo con suaje, vinil microperforado para aparadores y banners desplegables Roll-Up.",
    deliverables: ["Lona 13oz / 18oz", "Vinil Microperforado", "Banner Roll-Up"],
    impactMetric: "Tintas UV resistentes al sol y lluvia · 24 horas hábiles",
  },
  {
    id: "proj-branding-papeleria",
    title: "Branding, Tarjetas & Papelería Corporativa",
    client: "Consultorio y Servicios Profesionales",
    category: "BRANDING",
    heroAffinity: "branding",
    storyAffinity: "medical",
    image: "/images/hero-branding.jpg",
    summary:
      "Diseño de logotipo vectorial editable (AI, PDF, SVG, PNG), Manual de Marca con tipografía y Pantone, tarjetas de presentación mate/brillo, volantes y posts para redes.",
    deliverables: ["Manual de Marca", "Tarjetas Mate/Brillo", "Volantes & Folletos"],
    impactMetric: "Archivos listos para imprenta y redes sociales",
  },
  {
    id: "proj-promo-corporativos",
    title: "Artículos Promocionales Ejecutivos",
    client: "Regalos Corporativos · CDMX",
    category: "PROMOCIONALES",
    heroAffinity: "dtf_uv",
    storyAffinity: "corporate",
    image: "/images/hero-dtf-uv.jpg",
    summary:
      "Catálogo corporativo personalizado con tu logo: termos insulados térmicos, tazas cerámicas y mágicas, vasos ejecutivos, libretas de curpiel, bolígrafos de aluminio, cilindros y USBs.",
    deliverables: ["Termos & Tazas", "Libretas Curpiel", "Plumas Aluminio", "USBs"],
    impactMetric: "Personalización en DTF UV o grabado",
  },
  {
    id: "proj-soporte-pc",
    title: "Soporte Técnico, Programas & Upgrade PC",
    client: "Despachos, Diseñadores y Oficinas",
    category: "WEB",
    heroAffinity: "web",
    storyAffinity: "medical",
    image: "/images/hero-web.jpg",
    summary:
      "Reparación, formateo limpio, eliminación de virus, instalación de programas de diseño, arquitectura y oficina con licencias, más actualización de disco SSD, memoria RAM y pasta térmica.",
    deliverables: ["Programas Diseño/Oficina", "Formateo & Virus", "Upgrade SSD & RAM"],
    impactMetric: "Equipos rápidos y listos para trabajar",
  },
  {
    id: "proj-vinil-tabloides",
    title: "Vinil con Suaje, Folletos & Tabloides",
    client: "Campañas Comerciales · CDMX",
    category: "LONAS",
    heroAffinity: "printing",
    storyAffinity: "entrepreneur",
    image: "/images/hero-printing.jpg",
    summary:
      "Producción ágil en taller propio de Col. Obrera: vinil autoadhesivo brillante o mate con suaje, impresión en tabloide Konica Minolta, folletos y volantes publicitarios.",
    deliverables: ["Vinil con Suaje", "Tabloides", "Volantes & Folletos"],
    impactMetric: "Entrega express en 24 horas hábiles",
  },
];

/* ============================================================
   NARRATIVE CHAPTERS (Internal Reference — 100% Real Services)
   ============================================================ */
export const NARRATIVE_CHAPTERS = [
  {
    number: "01",
    title: "Tu marca nace.",
    serviceBehind: "Diseño Gráfico & Branding",
    description:
      "Logotipos vectoriales modernos, Manual de Marca con Pantone, tarjetas mate/brillo, volantes y diseños para redes sociales.",
    universeTarget: "crear-marca",
  },
  {
    number: "02",
    title: "Tu marca se imprime.",
    serviceBehind: "Impresión Digital & Lonas",
    description:
      "Lonas reforzadas 13oz y 18oz con bastilla y ojal, vinil adhesivo con suaje, vinil microperforado, Roll-Ups y tabloides.",
    universeTarget: "produccion-impresa",
  },
  {
    number: "03",
    title: "Tu marca se viste y regala.",
    serviceBehind: "DTF Textil, DTF UV & Promocionales",
    description:
      "Playeras, sudaderas y gorras en DTF Textil; termos, vasos, tazas, libretas de curpiel, plumas de aluminio y USBs.",
    universeTarget: "personalizar-productos",
  },
  {
    number: "04",
    title: "Tu marca llega a internet.",
    serviceBehind: "Páginas Web en México & Soporte PC",
    description:
      "5 Paquetes Oficiales Web con Dominio, Hosting, SSL, IA, WhatsApp y SEO CDMX, además de soporte técnico y programas PC.",
    universeTarget: "presencia-digital",
  },
] as const;

/* ============================================================
   PRODUCT CONFIGURATOR PRICING MATRIX (100% Real ADBA Products)
   ============================================================ */
export interface ConfiguratorOption {
  id: string;
  label: string;
  multiplier?: number;
  addonMxn?: number;
}

export interface ConfiguratorProductSpec {
  id: ConfiguratorProductId;
  name: string;
  category: string;
  image: string;
  unitLabel: string;
  minQty: number;
  maxQty: number;
  stepQty: number;
  defaultQty: number;
  baseUnitMxn: number;
  colors: ConfiguratorOption[];
  sizes: ConfiguratorOption[];
  finishes: ConfiguratorOption[];
  volumeDiscounts: { minQty: number; discountPct: number }[];
  turnaround: string;
}

export const CONFIGURATOR_PRODUCTS: Record<
  ConfiguratorProductId,
  ConfiguratorProductSpec
> = {
  termo_dtf_uv: {
    id: "termo_dtf_uv",
    name: "DTF UV & Promocionales (Termos, Tazas, Libretas)",
    category: "DTF UV / PROMOCIONALES",
    image: "/images/hero-dtf-uv.jpg",
    unitLabel: "piezas",
    minQty: 12,
    maxQty: 250,
    stepQty: 6,
    defaultQty: 24,
    baseUnitMxn: 195,
    colors: [
      { id: "termo_acero", label: "Termo de Acero Insulado", addonMxn: 25 },
      { id: "taza_ceramica", label: "Taza Cerámica o Mágica", addonMxn: -85 },
      { id: "vaso_cristal", label: "Vaso Ejecutivo / Cristal", addonMxn: -35 },
      { id: "libreta_pluma", label: "Libreta Curpiel / Pluma / USB", addonMxn: -45 },
    ],
    sizes: [
      { id: "logo_frente", label: "Logo Frontal (DTF UV 3D)", multiplier: 1.0 },
      { id: "doble_cara", label: "Impresión Doble Cara", multiplier: 1.18 },
      { id: "solo_planilla", label: "Solo Estampado DTF UV", multiplier: 0.45 },
    ],
    finishes: [
      { id: "uv_relieve", label: "Barniz Brillante Relieve 3D", addonMxn: 0 },
      { id: "grabado", label: "Grabado / Personalizado con Nombre", addonMxn: 25 },
    ],
    volumeDiscounts: [
      { minQty: 24, discountPct: 6 },
      { minQty: 50, discountPct: 12 },
      { minQty: 100, discountPct: 18 },
    ],
    turnaround: "24 – 48 horas hábiles",
  },
  playera_dtf_textil: {
    id: "playera_dtf_textil",
    name: "DTF Textil (Playeras, Sudaderas y Gorras)",
    category: "DTF TEXTIL",
    image: "/images/hero-dtf-textil.jpg",
    unitLabel: "prendas",
    minQty: 6,
    maxQty: 200,
    stepQty: 6,
    defaultQty: 18,
    baseUnitMxn: 210,
    colors: [
      { id: "playera_algodon", label: "Playera Algodón 100% (Oscura/Clara)", addonMxn: 0 },
      { id: "sudadera", label: "Sudadera Personalizada", addonMxn: 140 },
      { id: "gorra", label: "Gorra Estampada DTF Textil", addonMxn: -65 },
      { id: "maquila", label: "Solo Impresión DTF (Metro/Transfer)", addonMxn: -115 },
    ],
    sizes: [
      { id: "chest", label: "Logo Pecho (10×10 cm)", multiplier: 0.92 },
      { id: "front_back", label: "Frente + Espalda", multiplier: 1.15 },
      { id: "full_pack", label: "Frente + Espalda + Manga", multiplier: 1.25 },
    ],
    finishes: [
      { id: "algodon", label: "Algodón 100%", addonMxn: 0 },
      { id: "poliester", label: "Poliéster / Deportivo", addonMxn: 15 },
      { id: "mezclilla", label: "Mezclilla / Uso Rudo", addonMxn: 35 },
    ],
    volumeDiscounts: [
      { minQty: 18, discountPct: 7 },
      { minQty: 48, discountPct: 14 },
      { minQty: 100, discountPct: 20 },
    ],
    turnaround: "24 – 48 horas hábiles",
  },
  lona_espectacular: {
    id: "lona_espectacular",
    name: "Impresión Digital (Lonas, Vinil y Roll-Up)",
    category: "GRAN FORMATO",
    image: "/images/hero-printing.jpg",
    unitLabel: "m²",
    minQty: 1,
    maxQty: 80,
    stepQty: 1,
    defaultQty: 6,
    baseUnitMxn: 155,
    colors: [
      { id: "lona_13", label: "Lona Publicitaria 13oz", addonMxn: 0 },
      { id: "lona_18", label: "Lona Reforzada 18oz", addonMxn: 45 },
      { id: "vinil_adh", label: "Vinil Autoadhesivo (Brillante/Mate)", addonMxn: 75 },
      { id: "vinil_micro", label: "Vinil Microperforado (Ventanas/Autos)", addonMxn: 95 },
    ],
    sizes: [
      { id: "std", label: "Alta Resistencia Exterior UV", multiplier: 1.0 },
      { id: "suaje", label: "Con Suaje / Corte Especial", multiplier: 1.18 },
      { id: "rollup", label: "Incluye Estructura Roll-Up", multiplier: 1.45 },
    ],
    finishes: [
      { id: "ojillos", label: "Bastilla + Ojillos Metálicos", addonMxn: 0 },
      { id: "brillante", label: "Acabado Brillante", addonMxn: 15 },
      { id: "mate", label: "Acabado Mate", addonMxn: 15 },
    ],
    volumeDiscounts: [
      { minQty: 10, discountPct: 8 },
      { minQty: 25, discountPct: 15 },
      { minQty: 50, discountPct: 22 },
    ],
    turnaround: "24 – 48 horas hábiles",
  },
  sitio_web: {
    id: "sitio_web",
    name: "Diseño de Páginas Web en México",
    category: "SERVICIO ESTRELLA · WEB",
    image: "/images/hero-web.jpg",
    unitLabel: "secciones",
    minQty: 1,
    maxQty: 10,
    stepQty: 1,
    defaultQty: 4,
    baseUnitMxn: 1400,
    colors: [
      { id: "landing", label: "Paquete Landing / Negocio Local", addonMxn: 3500 },
      { id: "corp", label: "Paquete Corporativo + Catálogo", addonMxn: 6500 },
      { id: "ia_pro", label: "Paquete Pro con Asistente de IA", addonMxn: 9500 },
    ],
    sizes: [
      { id: "seo_base", label: "Dominio + Hosting + SSL + WhatsApp", multiplier: 1.0 },
      { id: "seo_cdmx", label: "+ Posicionamiento SEO Google CDMX", multiplier: 1.15 },
    ],
    finishes: [
      { id: "responsivo", label: "Diseño Responsivo Ultra Rápido", addonMxn: 0 },
      { id: "ai_widget", label: "Con Asistente de IA 24/7", addonMxn: 1800 },
    ],
    volumeDiscounts: [
      { minQty: 5, discountPct: 5 },
      { minQty: 8, discountPct: 10 },
    ],
    turnaround: "Entrega ágil llave en mano",
  },
};
