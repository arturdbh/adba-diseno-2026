"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Star,
  XCircle,
} from "lucide-react";
import { Icon3DName, Icon3DVariant } from "@/components/Icon3D";
import { ParallaxHeroBanner } from "@/components/ParallaxHeroBanner";
import { GalleryLightbox } from "@/components/editorial/GalleryLightbox";
import { MediaFrame } from "@/components/editorial/MediaFrame";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";
import { SplitText } from "@/components/editorial/SplitText";
import { useExperience } from "@/context/ExperienceProvider";
import { LiveText } from "@/context/SiteContentProvider";
import {
  CITY_STATES,
  CityStateId,
} from "@/lib/city/adba-city";
import { getPromotionPackage } from "@/lib/city/living-city-director";

const StudioLoadingFallback = () => (
  <div className="apple-glass mt-10 flex min-h-[280px] items-center justify-center rounded-[30px] text-xs text-white/60">
    Cargando herramienta interactiva...
  </div>
);

const BusinessScanner = dynamic(
  () => import("@/components/BusinessScanner").then((m) => m.BusinessScanner),
  { ssr: false, loading: StudioLoadingFallback }
);
const DtfTextilUploaderStudio = dynamic(
  () =>
    import("@/components/DtfTextilUploaderStudio").then(
      (m) => m.DtfTextilUploaderStudio
    ),
  { ssr: false, loading: StudioLoadingFallback }
);
const DtfUvUploaderStudio = dynamic(
  () =>
    import("@/components/DtfUvUploaderStudio").then(
      (m) => m.DtfUvUploaderStudio
    ),
  { ssr: false, loading: StudioLoadingFallback }
);
const WebPortfolioShowcase = dynamic(
  () =>
    import("@/components/WebPortfolioShowcase").then(
      (m) => m.WebPortfolioShowcase
    ),
  { ssr: false, loading: StudioLoadingFallback }
);

/* ============================================================
   PÁGINA INDEPENDIENTE POR SERVICIO — ADBA ad
   - Cada página anuncia ÚNICAMENTE su servicio/proyecto.
   - TODAS las páginas incluyen su caja editorial de resumen + 4 specs
     (mismo estilo que Prensa Digital Profesional · Konica Minolta).
   - En Web: los 5 Paquetes Oficiales de www.adbadiseno.com con precios reales.
   - En DTF UV: simulador realista de 5 rígidos (sin repetir en Promos).
   - En DTF Textil: simulador realista en 8 colores de playera.
   - Sin widget "Mi Proyecto".
   ============================================================ */

const SPACE_ICON_MAP: Record<
  CityStateId,
  { name: Icon3DName; variant: Icon3DVariant }
> = {
  web: { name: "globe", variant: "sky_indigo" },
  impresion: { name: "printer", variant: "orange_gold" },
  uv: { name: "cube", variant: "violet_magenta" },
  textil: { name: "shirt", variant: "crimson_magenta" },
  marca: { name: "palette", variant: "green_sky" },
  promocionales: { name: "gift", variant: "gold_amber" },
  soporte: { name: "wrench", variant: "emerald_cyan" },
  asesor: { name: "compass", variant: "spectrum" },
};

const SERVICE_CHARACTER_MAP: Record<
  CityStateId,
  {
    image: string;
    alt: string;
    tintRgb: string;
    bubble: string;
    chip: string;
  }
> = {
  marca: {
    image: "/images/char-diseno.png?v=6",
    alt: "Diseñador gráfico 3D de ADBA con tableta y lápiz digital",
    tintRgb: "125 211 252",
    bubble: "Vectores · Pantone",
    chip: "Identidad y Branding",
  },
  web: {
    image: "/images/char-web.png?v=6",
    alt: "Diseñadora web 3D de ADBA con laptop e interfaces digitales",
    tintRgb: "125 211 252",
    bubble: "5 Paquetes + IVA",
    chip: "Dominio y Hosting 1er Año",
  },
  impresion: {
    image: "/images/char-impresion.png?v=6",
    alt: "Especialista 3D de impresión sosteniendo pruebas a todo color y abanico Pantone CMYK",
    tintRgb: "125 211 252",
    bubble: "Konica 33–120 cm",
    chip: "Prensa Digital CMYK",
  },
  uv: {
    image: "/images/char-uv.png?v=6",
    alt: "Especialista 3D sosteniendo un termo negro personalizado con DTF UV relieve 3D",
    tintRgb: "125 211 252",
    bubble: "Relieve 3D UV",
    chip: "Termos · Tazas · Rígidos",
  },
  textil: {
    image: "/images/char-textil.png?v=6",
    alt: "Creadora 3D mostrando una playera negra con estampado DTF Textil HD",
    tintRgb: "125 211 252",
    bubble: "DTF Textil HD",
    chip: "Playeras · Gorras · Mandiles",
  },
  promocionales: {
    image: "/images/char-promos.png?v=3",
    alt: "Especialista 3D sosteniendo taza y libreta promocional personalizada",
    tintRgb: "125 211 252",
    bubble: "Con tu logotipo",
    chip: "Entregas 24 horas hábiles CDMX",
  },
  soporte: {
    image: "/images/char-soporte.png?v=3",
    alt: "Técnico 3D de soporte PC sosteniendo laptop y disco SSD NVMe",
    tintRgb: "125 211 252",
    bubble: "SSD · RAM · Software",
    chip: "Diagnóstico en Taller",
  },
  asesor: {
    image: "/images/char-diseno.png?v=6",
    alt: "Asesor digital 3D de ADBA Diseño",
    tintRgb: "125 211 252",
    bubble: "Precios al instante",
    chip: "Asesor ADBA 24/7",
  },
};

interface EditorialSummary {
  eyebrow: string;
  headline: string;
  paragraphs: [string, string];
  specs: { title: string; text: string }[];
}

const SERVICE_SUMMARIES: Record<CityStateId, EditorialSummary> = {
  web: {
    eyebrow: "Diseño y Desarrollo Web · adbadiseno.com",
    headline:
      "Sitios web veloces en México pensados para convertir visitas en mensajes de WhatsApp.",
    paragraphs: [
      "En ADBA ad desarrollamos páginas web profesionales optimizadas para teléfonos 4G/5G con carga en menos de 2 segundos, diseño moderno y estructura clara enfocada en que tus clientes te encuentren y te escriban sin fricción.",
      "Todos nuestros paquetes oficiales incluyen Dominio .com, Hosting por 1 año, certificado de seguridad SSL, conexión directa a WhatsApp y arquitectura lista para posicionamiento SEO en Google México y CDMX.",
    ],
    specs: [
      {
        title: "Todo incluido 1 año",
        text: "Dominio .com, Hosting rápido de alto rendimiento y certificado de seguridad SSL gratis.",
      },
      {
        title: "100% móvil y veloz",
        text: "Adaptado a celulares, tablets y computadoras con tiempos de carga ultra rápidos.",
      },
      {
        title: "WhatsApp e IA 24/7",
        text: "Botón directo a WhatsApp y opción de agente de Inteligencia Artificial para atención continua.",
      },
      {
        title: "SEO en Google CDMX",
        text: "Estructura técnica y palabras clave preparadas para atraer prospectos locales orgánicos.",
      },
    ],
  },
  impresion: {
    eyebrow: "Prensa Digital Profesional · Konica Minolta",
    headline:
      "Impresión láser a todo color desde 33 × 48 cm hasta formato largo de 33 × 120 cm.",
    paragraphs: [
      "En ADBA ad contamos con prensa digital Konica Minolta calibrada para entregar colores intensos, negros profundos y textos perfectamente definidos sin necesidad de placas ni tirajes mínimos altos.",
      "Nuestra capacidad de alimentación de hoja larga nos permite imprimir piezas panorámicas de 33 cm de ancho hasta 120 cm de largo a todo color, ideales para menús desplegables de 3 o 4 cuerpos, portadas, cenefas comerciales, trípticos largos, pósters y catálogos especiales.",
    ],
    specs: [
      {
        title: "Medidas disponibles",
        text: "Carta, Doble Carta, Tabloide Rebasado (33 × 48 cm) y formato largo hasta 33 × 120 cm.",
      },
      {
        title: "Sustratos y papeles",
        text: "Couché 150g a 300g, cartulina sulfatada, opalina lisa o texturizada, bond y papel adhesivo.",
      },
      {
        title: "Calidad a todo color",
        text: "Registro exacto frente y vuelta (dúplex) con fidelidad fotográfica CMYK y degradados limpios.",
      },
      {
        title: "Sin mínimos de offset",
        text: "Desde 1 prueba de color hasta cientos de pliegos con entrega regular de 24 a 48h en Col. Obrera.",
      },
    ],
  },
  uv: {
    eyebrow: "Estampado Rígido con Relieve · DTF UV 3D",
    headline:
      "Personalización con barniz brillante en relieve 3D resistente al agua, alcohol y uso diario.",
    paragraphs: [
      "El DTF UV revoluciona la personalización sobre objetos rígidos sin necesidad de calor, planchas ni placas costosas. Cada gráfico se imprime con tinta CMYK + base blanca + barniz UV curado que crea un relieve táctil elegante.",
      "Se adhiere firmemente a termos de acero inoxidable, tazas cerámicas, vasos de cristal, plumas metálicas, placas de acrílico, madera y libretas, ofreciendo acabados corporativos listos en 24 horas hábiles.",
    ],
    specs: [
      {
        title: "Superficies compatibles",
        text: "Metal, acero inoxidable, vidrio, cerámica, acrílico, madera, plástico rígido y curpiel.",
      },
      {
        title: "Relieve 3D táctil",
        text: "Capa de barniz brillante protector que resalta tu logotipo y se siente al tacto.",
      },
      {
        title: "Alta resistencia",
        text: "Soporta lavados frecuentes, humedad, fricción y rasguños sin perder intensidad.",
      },
      {
        title: "Planillas o terminado",
        text: "Pide tus planillas DTF UV listas para despegar y pegar, o el producto ya terminado.",
      },
    ],
  },
  textil: {
    eyebrow: "Estampado Textil de Alta Durabilidad · DTF Textil",
    headline:
      "Colores intensos y poliamida elástica que no se agrieta en prendas oscuras o claras.",
    paragraphs: [
      "Nuestro sistema DTF Textil combina tintas de alta saturación con adhesivo termofusible elástico de tacto suave, logrando estampados nítidos sobre playeras negras, blancas y de cualquier color sin perder definición en detalles pequeños.",
      "Es perfecto tanto para marcas propias de ropa como para uniformes de cafeterías, restaurantes, oficinas y eventos, disponible por metro lineal listo para planchar o en prenda completamente maquilada.",
    ],
    specs: [
      {
        title: "Todo tipo de tela",
        text: "Algodón 100%, poliéster, mezclas, mezclilla y prendas oscuras, blancas o de color.",
      },
      {
        title: "Elasticidad real",
        text: "Acompaña el movimiento de la tela sin cuartearse ni despegarse tras decenas de lavadas.",
      },
      {
        title: "Metro o prenda armada",
        text: "Venta por metro lineal para talleres o maquila completa en playeras, sudaderas y gorras.",
      },
      {
        title: "Sin límites de color",
        text: "Fotografías, degradados y logos multicolores sin cobro por número de tintas ni marcos.",
      },
    ],
  },
  marca: {
    eyebrow: "Estudio de Identidad & Pre-prensa · Diseño Gráfico",
    headline:
      "Identidad visual profesional calibrada para verse impecable en imprenta y pantallas.",
    paragraphs: [
      "Tu logotipo y papelería hablan por tu negocio antes que tú. En ADBA ad diseñamos marcas limpias, memorables y técnicamente preparadas desde el inicio para funcionar en tarjetas, DTF, impresión digital y redes sociales.",
      "Entregamos todos tus archivos vectoriales editables (AI, PDF, SVG, EPS y PNG transparente a 300 DPI), Manual de Marca con códigos Pantone/CMYK y materiales publicitarios coherentes para posicionar tu empresa.",
    ],
    specs: [
      {
        title: "Vectores editables",
        text: "Entregables oficiales en AI, PDF, SVG, EPS y PNG transparente de alta resolución.",
      },
      {
        title: "Manual de Marca",
        text: "Paleta Pantone, CMYK y RGB, tipografías y reglas claras de aplicación.",
      },
      {
        title: "Papelería comercial",
        text: "Tarjetas mate o brillo, volantes, folletos, hojas membretadas y carpetas.",
      },
      {
        title: "Artes para redes",
        text: "Diseño profesional de publicaciones, portadas y banners para Facebook e Instagram.",
      },
    ],
  },
  promocionales: {
    eyebrow: "Catálogo Corporativo con tu Logotipo · Promocionales",
    headline:
      "Artículos útiles y duraderos que mantienen tu marca en manos de tus clientes todo el año.",
    paragraphs: [
      "Un buen artículo promocional no termina olvidado en un cajón: se usa diario en la oficina, el auto o una junta. Seleccionamos artículos corporativos de excelente presentación y los personalizamos directamente en nuestro taller.",
      "Manejamos termos insulados de acero, tazas cerámicas y mágicas, vasos ejecutivos, libretas en curpiel, bolígrafos metálicos de aluminio, cilindros deportivos y memorias USB con precios preferenciales por volumen.",
    ],
    specs: [
      {
        title: "Bebidas y escritorio",
        text: "Termos insulados de acero, tazas cerámicas/mágicas, vasos ejecutivos y cilindros.",
      },
      {
        title: "Línea ejecutiva",
        text: "Libretas en curpiel, bolígrafos metálicos de aluminio y memorias USB personalizadas.",
      },
      {
        title: "Acabado profesional",
        text: "Personalización precisa con DTF UV 3D o grabado para máxima durabilidad.",
      },
      {
        title: "Precios por volumen",
        text: "Opciones accesibles para eventos, congresos, kits de bienvenida y regalos de fin de año.",
      },
    ],
  },
  soporte: {
    eyebrow: "Laboratorio de Cómputo & Software · Soporte PC",
    headline:
      "Recupera la velocidad de tus equipos y trabaja con tus programas listos sin bloqueos.",
    paragraphs: [
      "Una computadora lenta o con fallas detiene tu operación diaria. En ADBA ad brindamos mantenimiento preventivo y correctivo enfocado en estaciones de trabajo para diseño gráfico, arquitectura, oficina y uso profesional.",
      "Realizamos instalación de paquetería especializada, respaldos y formateo limpio, eliminación profunda de virus, así como actualizaciones físicas con discos sólidos SSD, memoria RAM y cambio de pasta térmica.",
    ],
    specs: [
      {
        title: "Programas especializados",
        text: "Instalación y configuración de software de diseño gráfico, arquitectura y oficina.",
      },
      {
        title: "Upgrade SSD y RAM",
        text: "Aceleración notable de arranque y multitarea con discos sólidos y ampliación de memoria.",
      },
      {
        title: "Formateo y antivirus",
        text: "Respaldo de información, sistema operativo limpio y eliminación de malware.",
      },
      {
        title: "Mantenimiento térmico",
        text: "Limpieza interna de polvo y cambio de pasta térmica para evitar sobrecalentamientos.",
      },
    ],
  },
  asesor: {
    eyebrow: "Atención Directa en Taller · Col. Obrera, CDMX",
    headline:
      "Orientación clara para elegir exactamente lo que conviene a tu negocio y presupuesto.",
    paragraphs: [
      "Si tienes una idea o proyecto y no sabes qué técnica de impresión, material o paquete web te conviene más, nuestro equipo en Col. Obrera te orienta de forma directa y transparente.",
      "Revisamos tus archivos sin costo antes de pasar a producción para asegurar que tus colores, medidas y acabados salgan perfectos desde la primera entrega.",
    ],
    specs: [
      {
        title: "Revisión de archivos",
        text: "Validamos resolución 300 DPI, vectores y márgenes de corte antes de imprimir.",
      },
      {
        title: "Cotización ágil",
        text: "Atención humana directa por WhatsApp (55 8393 8608) sin formularios eternos.",
      },
      {
        title: "Entrega 24 horas hábiles",
        text: "Producción en taller propio con 50% de anticipo y 50% contra entrega.",
      },
      {
        title: "Un solo taller aliado",
        text: "Integra impresión Konica Minolta, DTF, diseño, promocionales, web y soporte PC.",
      },
    ],
  },
};

/* ============================================================
   5 PAQUETES OFICIALES DE WWW.ADBADISENO.COM (PRECIOS REALES MXN)
   ============================================================ */
const OFFICIAL_WEB_PACKAGES = [
  {
    name: "Paquete Inicial / Emprendedor",
    price: "$3,500",
    currency: "MXN + IVA",
    tag: "Arranque Rápido",
    featured: false,
    idealFor: "Ideal para pequeños negocios o profesionales independientes.",
    features: [
      "Sitio Web Landing Page (1 sección)",
      "Botón directo a WhatsApp",
      "Adaptado 100% a celulares y tablets",
      "Formulario de contacto por correo",
      "Certificado de seguridad SSL gratis",
      "Dominio .com + Hosting incluidos 1er año",
    ],
  },
  {
    name: "Gestor Autoadministrable",
    price: "$5,500",
    currency: "MXN + IVA",
    tag: "WordPress Custom",
    featured: false,
    idealFor: "Para administrar y publicar tu propio contenido fácilmente.",
    features: [
      "Sistema CMS WordPress instalado y configurado",
      "Panel autoadministrable para blogs y fotos",
      "Diseño responsivo con plantilla profesional",
      "Plugins de SEO y velocidad optimizados",
      "Capacitación en video para administrar",
      "Dominio .com + Hosting incluidos 1er año",
    ],
  },
  {
    name: "Paquete Completo / Pyme Pro",
    price: "$7,500",
    currency: "MXN + IVA",
    tag: "El Más Vendido",
    featured: true,
    idealFor: "Para empresas que buscan imagen de alta gama y atención con IA.",
    features: [
      "Sitio Multi-Página (Inicio, Servicios, Nosotros, Portafolio, Contacto)",
      "Agente de Inteligencia Artificial en chat en vivo",
      "Galería interactiva de trabajos realizados",
      "Botón directo a WhatsApp y optimización de velocidad",
      "Dominio .com + Hosting + SSL incluidos 1er año",
    ],
  },
  {
    name: "Tienda Virtual Pyme",
    price: "$10,500",
    currency: "MXN + IVA",
    tag: "E-Commerce",
    featured: false,
    idealFor: "Para iniciar la venta de productos por internet de forma rápida.",
    features: [
      "Catálogo de hasta 40 productos ordenados",
      "Carrito de compras y pedidos directos a WhatsApp",
      "Integración de cobros con tarjeta (Stripe / Mercado Pago)",
      "Panel sencillo para modificar precios y stock",
      "Dominio .com + Hosting + SSL incluidos 1er año",
    ],
  },
  {
    name: "Tienda Shopify / Sistemas a Medida",
    price: "Desde $14,500",
    currency: "MXN + IVA",
    tag: "Escala & A Medida",
    featured: false,
    idealFor: "Tienda Shopify ($14,500 + IVA) o sistemas a medida (desde $18,500 + IVA).",
    features: [
      "Configuración profesional en Shopify lista para vender",
      "Desarrollo a medida: reservaciones o cotizadores dinámicos",
      "Sitios multi-idioma y módulos personalizados",
      "3 rondas de revisiones y ajustes incluidos",
      "Soporte técnico prioritario y entrega ágil",
    ],
  },
];

const WEB_MAINTENANCE_PLANS = [
  {
    name: "Mantenimiento Esencial",
    price: "$650",
    period: "MXN/mes + IVA",
    annualNote: "o $6,500 MXN/año + IVA (ahorras 2 meses)",
    tag: "Sitios Informativos & Pyme",
    featured: false,
    idealFor: "Ideal para Paquetes 1, 2 y 3 (Landing, WordPress y Pyme Pro).",
    highlights: [
      "Actualización mensual de seguridad, plugins y certificado SSL",
      "Respaldos semanales automáticos y restauración ante fallos",
      "Hasta 2 ajustes menores/mes (textos, precios o fotos enviadas)",
      "Soporte técnico por WhatsApp en horario hábil (Lun–Vie 11:00 am – 6:30 pm)",
    ],
  },
  {
    name: "Mantenimiento Tienda / Pro",
    price: "$1,500",
    period: "MXN/mes + IVA",
    annualNote: "o $15,000 MXN/año + IVA (ahorras 2 meses)",
    tag: "Tiendas Online & IA",
    featured: true,
    idealFor: "Ideal para Paquetes 4 y 5 (Tienda Virtual, Shopify o Sistemas).",
    highlights: [
      "Monitoreo de disponibilidad y revisión de pasarelas de pago",
      "Respaldos diarios externos y protección anti-malware/spam",
      "Hasta 4 ajustes/mes (banners, cupones o hasta 10 productos)",
      "Soporte prioritario por WhatsApp ante incidencias críticas",
    ],
  },
  {
    name: "Soporte por Evento",
    price: "$550",
    period: "MXN + IVA / hora",
    annualNote: "Mínimo 1 hora por solicitud · Sin renta mensual",
    tag: "Bajo Demanda",
    featured: false,
    idealFor: "Para clientes sin póliza mensual que requieren ajustes puntuales.",
    highlights: [
      "Cambios de contenido, banners, enlaces o secciones menores",
      "Diagnóstico y corrección de errores puntuales",
      "Cotización previa antes de ejecutar cualquier cambio",
      "Facturación electrónica CFDI disponible (+ IVA)",
    ],
  },
];

const MAINTENANCE_INCLUDED = [
  "Actualizaciones de seguridad del sitio, plugins, plantillas y verificación de certificado SSL activo.",
  "Copias de seguridad periódicas (semanales en Esencial / diarias en Tienda Pro) y restauración en caso de caída.",
  "Cambios menores mensuales según tu plan: actualización de textos, precios, teléfonos, horarios, banners o fotos proporcionadas por el cliente.",
  "Soporte técnico prioritario por WhatsApp en horario hábil (Lunes a Viernes de 11:00 am a 6:30 pm).",
];

const MAINTENANCE_EXCLUDED = [
  "Renovación anual de dominio (.com/.mx) y hosting a partir del 2.º año, ni licencias o plugins premium de pago (se cotizan a tarifa vigente del proveedor).",
  "Suscripciones de terceros: mensualidad de Shopify, comisiones de Stripe/Mercado Pago, créditos de APIs de IA o WhatsApp Business API.",
  "Rediseño visual completo, cambio de plantilla o creación de páginas y secciones nuevas desde cero.",
  "Desarrollo de nuevas funciones a medida (nuevos módulos, integraciones externas, CRM/ERP o pasarelas extra).",
  "Carga masiva de catálogos (+10 productos nuevos), fotografía profesional, diseño gráfico de campañas o redacción de contenido desde cero.",
  "Marketing digital: administración de redes sociales, pauta en Meta/Google Ads o campañas de SEO mensual continuo.",
];

export function CityStateExperience({ stateId }: { stateId: CityStateId }) {
  const { profile, activeOffer } = useExperience();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const state = CITY_STATES[stateId];
  const summary = SERVICE_SUMMARIES[stateId];
  const iconMeta = SPACE_ICON_MAP[stateId];
  const promoPackage = getPromotionPackage({
    stateId,
    globalOfferTitle: activeOffer?.active ? activeOffer.title : undefined,
    activeEvent: profile.activeEvent.id,
  });

  const handleStateWhatsApp = (extra?: string) => {
    const tag = `[${state.name}]`;
    const msg = extra
      ? `Hola ADBA ad ${tag} Quiero información y cotización sobre: ${extra}.`
      : `Hola ADBA ad ${tag} Me interesa información y cotización de ${state.name}.`;
    window.open(
      `https://wa.me/525583938608?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <main className="relative pb-20 pt-6 text-[#f5f5f7]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ARTSTOCK ANIMATED 3D CHARACTER HERO DEDICATED TO THIS SERVICE */}
        <ParallaxHeroBanner
          image={state.image}
          imageAlt={state.name}
          imageWidth={1200}
          imageHeight={675}
          icon3D={iconMeta}
          badge={`${state.name} · ${promoPackage.localOfferBadge}`}
          accentHex="#7dd3fc"
          glowRgba="rgba(125,211,252, 0.36)"
          characterImage={SERVICE_CHARACTER_MAP[stateId].image}
          characterAlt={SERVICE_CHARACTER_MAP[stateId].alt}
          characterTintRgb={SERVICE_CHARACTER_MAP[stateId].tintRgb}
          characterBubble={SERVICE_CHARACTER_MAP[stateId].bubble}
          characterChip={SERVICE_CHARACTER_MAP[stateId].chip}
          title={
            <LiveText
              id={`state.${stateId}.heroHeadline`}
              fallback={state.heroHeadline}
              label={`Hero ${state.name} · Título`}
            />
          }
          subtitle={
            <LiveText
              id={`state.${stateId}.heroSubtitle`}
              fallback={state.heroSubtitle}
              multiline
              label={`Hero ${state.name} · Subtítulo`}
            />
          }
          actions={
            <button
              type="button"
              onClick={() => handleStateWhatsApp()}
              className="as-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold text-white sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Cotizar {state.name}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          }
        />

        {/* EDITORIAL SUMMARY BOX FOR EVERY SINGLE SERVICE PAGE */}
        <section className="mt-12">
          <ParallaxCard distance={14}>
          <div
            style={{ "--card-glow": state.glowRgba } as React.CSSProperties}
            className="apple-glass rounded-[28px] p-6 sm:p-9"
          >
            <p className="as-kicker">
              <LiveText
                id={`state.${stateId}.summaryEyebrow`}
                fallback={summary.eyebrow}
                label={`Resumen ${state.name} · Etiqueta`}
              />
            </p>
            <h2 className="font-display mt-2.5 text-xl font-bold text-[#f4f8fd] sm:text-3xl">
              <LiveText
                id={`state.${stateId}.summaryHeadline`}
                fallback={summary.headline}
                label={`Resumen ${state.name} · Título`}
              />
            </h2>

            <div className="mt-5 grid gap-6 text-sm leading-relaxed text-white/80 lg:grid-cols-2">
              <div className="space-y-4">
                <p>
                  <LiveText
                    id={`state.${stateId}.summaryP1`}
                    fallback={summary.paragraphs[0]}
                    multiline
                    label={`Resumen ${state.name} · Párrafo 1`}
                  />
                </p>
                <p>
                  <LiveText
                    id={`state.${stateId}.summaryP2`}
                    fallback={summary.paragraphs[1]}
                    multiline
                    label={`Resumen ${state.name} · Párrafo 2`}
                  />
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {summary.specs.map((spec, sIdx) => (
                  <div
                    key={spec.title}
                    className="rounded-2xl border border-white/14 bg-black/50 p-4"
                  >
                    <h3
                      className="font-display text-sm font-semibold"
                      style={{ color: state.accent }}
                    >
                      <LiveText
                        id={`state.${stateId}.spec.${sIdx}.title`}
                        fallback={spec.title}
                        label={`Ficha ${state.name} #${sIdx + 1} · Título`}
                      />
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                      <LiveText
                        id={`state.${stateId}.spec.${sIdx}.text`}
                        fallback={spec.text}
                        multiline
                        label={`Ficha ${state.name} #${sIdx + 1} · Texto`}
                      />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </ParallaxCard>
        </section>

        {/* SERVICE-ONLY INTERACTIVE SIMULATORS (STRICTLY IN THEIR OWN PAGE) */}
        {stateId === "uv" ? (
          <DtfUvUploaderStudio
            accentHex={state.accent}
            glowRgba={state.glowRgba}
          />
        ) : null}

        {stateId === "textil" ? (
          <DtfTextilUploaderStudio
            accentHex={state.accent}
            glowRgba={state.glowRgba}
          />
        ) : null}

        {/* OFFICIAL 5 WEB PACKAGES FROM WWW.ADBADISENO.COM (ONLY ON /estados/web) */}
        {stateId === "web" ? (
          <section className="mt-12">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: state.accent }}
                >
                  Paquetes Oficiales · www.adbadiseno.com
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
                  Nuestros 5 Paquetes de Páginas Web en México.
                </h2>
              </div>
              <span className="text-xs text-white/65">
                Precios + IVA · Dominio .com + Hosting incluidos 1er año (paquetes 1 al 4)
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {OFFICIAL_WEB_PACKAGES.map((pkg, pIdx) => (
                <ParallaxCard
                  key={pkg.name}
                  distance={pIdx % 3 === 1 ? -14 : 18}
                  className="h-full"
                >
                <div
                  style={
                    {
                      "--card-glow": pkg.featured
                        ? "rgba(125,211,252, 0.16)"
                        : "rgba(125,211,252, 0.09)",
                    } as React.CSSProperties
                  }
                  className={`apple-glass flex h-full flex-col justify-between rounded-[26px] p-6 ${
                    pkg.featured ? "border-[#38bdf8]/50 ring-1 ring-[#38bdf8]/30" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-tech inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          pkg.featured
                            ? "as-btn-primary text-white"
                            : "border border-[#38bdf8]/35 bg-[#38bdf8]/12 text-[#bae6fd]"
                        }`}
                      >
                        {pkg.featured ? <Star className="h-3 w-3" /> : null}
                        <LiveText
                          id={`web.pkg.${pIdx}.tag`}
                          fallback={pkg.tag}
                          label={`Paquete Web #${pIdx + 1} · Etiqueta`}
                        />
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-xl font-bold text-[#f4f8fd]">
                      <LiveText
                        id={`web.pkg.${pIdx}.name`}
                        fallback={pkg.name}
                        label={`Paquete Web #${pIdx + 1} · Nombre`}
                      />
                    </h3>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-bold text-[#f4f8fd]">
                        <LiveText
                          id={`web.pkg.${pIdx}.price`}
                          fallback={pkg.price}
                          label={`Paquete Web #${pIdx + 1} · Precio`}
                        />
                      </span>
                      <span className="text-xs font-semibold text-[#7dd3fc]">
                        <LiveText
                          id={`web.pkg.${pIdx}.currency`}
                          fallback={pkg.currency}
                          label={`Paquete Web #${pIdx + 1} · Moneda`}
                        />
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#9aa9bc]">
                      <LiveText
                        id={`web.pkg.${pIdx}.idealFor`}
                        fallback={pkg.idealFor}
                        multiline
                        label={`Paquete Web #${pIdx + 1} · Descripción`}
                      />
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-[#f4f8fd]/85">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleStateWhatsApp(`${pkg.name} (${pkg.price} ${pkg.currency})`)
                    }
                    className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold transition ${
                      pkg.featured
                        ? "as-btn-primary text-white"
                        : "border border-[#38bdf8]/50 bg-[#f1f7ff]/15 text-[#f4f8fd] hover:bg-[#38bdf8] hover:text-[#0a1019]"
                    }`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Contratar {pkg.name.split(" / ")[0]}</span>
                  </button>
                </div>
                </ParallaxCard>
              ))}
            </div>

            {/* TRANSPARENT COMMERCIAL TERMS FOR WEB PACKAGES */}
            <ParallaxCard distance={12}>
            <div className="apple-glass mt-6 grid gap-3 rounded-[24px] p-5 text-xs text-[#9aa9bc] md:grid-cols-3">
              <div>
                <p className="font-semibold text-[#f4f8fd]">Precios + IVA y pagos</p>
                <p className="mt-1 leading-relaxed">
                  Todos los paquetes son más IVA (facturación CFDI disponible).
                  Trabajamos con 50% de anticipo al iniciar y 50% al entregar.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#f4f8fd]">
                  Renovación a partir del 2.º año
                </p>
                <p className="mt-1 leading-relaxed">
                  Dominio y hosting están incluidos el 1er año (paquetes 1–4).
                  Al renovar del 2.º año en adelante aplica la tarifa vigente
                  del proveedor + mantenimiento, o puedes contratar el hosting a
                  tu nombre.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#f4f8fd]">
                  Suscripciones de terceros
                </p>
                <p className="mt-1 leading-relaxed">
                  La renta mensual de Shopify (desde $25 USD/mes), comisiones de
                  Stripe/Mercado Pago o consumo externo de APIs de IA/WhatsApp
                  Business corren por cuenta del cliente.
                </p>
              </div>
            </div>
            </ParallaxCard>

            {/* WEB MAINTENANCE PLANS: COST, WHAT IS INCLUDED & WHAT IS NOT */}
            <div className="mt-10">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="as-kicker">
                    Pólizas Opcionales · Continuidad y Seguridad
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-bold text-[#f4f8fd]">
                    Mantenimiento y Soporte Web.
                  </h3>
                </div>
                <span className="text-xs text-[#9aa9bc]">
                  Precios + IVA · Renovación de hosting y dominio del 2.º año se cotiza aparte
                </span>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {WEB_MAINTENANCE_PLANS.map((plan, mIdx) => (
                  <ParallaxCard
                    key={plan.name}
                    distance={mIdx === 1 ? -14 : 16}
                    className="h-full"
                  >
                  <div
                    style={
                      {
                        "--card-glow": plan.featured
                          ? "rgba(125,211,252, 0.16)"
                          : "rgba(125,211,252, 0.09)",
                      } as React.CSSProperties
                    }
                    className={`apple-glass flex h-full flex-col justify-between rounded-[26px] p-6 ${
                      plan.featured ? "border-[#38bdf8]/50 ring-1 ring-[#38bdf8]/30" : ""
                    }`}
                  >
                    <div>
                      <span
                        className={`font-mono-tech inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          plan.featured
                            ? "as-btn-primary text-white"
                            : "border border-[#38bdf8]/35 bg-[#38bdf8]/12 text-[#bae6fd]"
                        }`}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {plan.tag}
                      </span>

                      <h4 className="font-display mt-4 text-lg font-bold text-[#f4f8fd]">
                        <LiveText
                          id={`web.maint.${mIdx}.name`}
                          fallback={plan.name}
                          label={`Mantenimiento #${mIdx + 1} · Nombre`}
                        />
                      </h4>

                      <div className="mt-2.5 flex items-baseline gap-1.5">
                        <span className="font-display text-3xl font-bold text-[#f4f8fd]">
                          <LiveText
                            id={`web.maint.${mIdx}.price`}
                            fallback={plan.price}
                            label={`Mantenimiento #${mIdx + 1} · Precio`}
                          />
                        </span>
                        <span className="text-xs font-semibold text-[#7dd3fc]">
                          {plan.period}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-[#bae6fd]">
                        {plan.annualNote}
                      </p>
                      <p className="mt-2 text-xs text-[#9aa9bc]">{plan.idealFor}</p>

                      <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-[#f4f8fd]/85">
                        {plan.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleStateWhatsApp(`${plan.name} (${plan.price} ${plan.period})`)
                      }
                      className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition ${
                        plan.featured
                          ? "as-btn-primary text-white"
                          : "border border-[#38bdf8]/50 bg-[#f1f7ff]/15 text-[#f4f8fd] hover:bg-[#38bdf8] hover:text-[#0a1019]"
                      }`}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Solicitar {plan.name.replace("Mantenimiento ", "")}</span>
                    </button>
                  </div>
                  </ParallaxCard>
                ))}
              </div>

              {/* CLEAR SCOPE: WHAT IS INCLUDED VS NOT INCLUDED (UNIFIED ARTSTOCK PALETTE) */}
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <ParallaxCard distance={14} className="h-full">
                <div className="apple-glass h-full rounded-[24px] border-[#38bdf8]/25 p-5">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#bae6fd]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                    <span>Qué SÍ incluye el mantenimiento</span>
                  </p>
                  <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#f4f8fd]/85">
                    {MAINTENANCE_INCLUDED.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                </ParallaxCard>

                <ParallaxCard distance={-12} className="h-full">
                <div className="apple-glass h-full rounded-[24px] p-5">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9aa9bc]">
                    <XCircle className="h-4 w-4 shrink-0 text-[#9aa9bc]" />
                    <span>Qué NO incluye (se cotiza aparte)</span>
                  </p>
                  <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#9aa9bc]">
                    {MAINTENANCE_EXCLUDED.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/40" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                </ParallaxCard>
              </div>
            </div>

            {/* INTERACTIVE 5-DEMO PORTFOLIO EXEMPLIFYING EACH OFFICIAL PACKAGE */}
            <WebPortfolioShowcase />
          </section>
        ) : null}

        {/* RELATED PHOTO GALLERY EXCLUSIVELY FOR THIS SERVICE (MEDIAFRAME + LIGHTBOX) */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.18em]"
                style={{ color: state.accent }}
              >
                Galería · {state.name}
              </p>
              <div className="mt-1">
                <SplitText
                  as="h2"
                  by="word"
                  each={0.045}
                  text={`Fotos relacionadas de ${state.name}`}
                  className="font-display text-2xl font-semibold text-white sm:text-3xl"
                />
              </div>
            </div>
            <span className="text-xs text-white/60">
              Pulsa cualquier imagen para verla en grande · Col. Obrera, CDMX
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {state.gallery.map((photo, idx) => (
              <ParallaxCard
                key={photo.title}
                distance={idx === 1 ? -14 : 18}
                className="h-full"
              >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                style={{ "--card-glow": state.glowRgba } as React.CSSProperties}
                className="apple-glass group h-full w-full overflow-hidden rounded-[26px] text-left transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
              >
                <MediaFrame
                  src={photo.src}
                  alt={photo.title}
                  ratio="16 / 10"
                  parallax={8}
                  caption="Ver en grande"
                >
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white opacity-0 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:opacity-100"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </MediaFrame>
                <div className="p-5">
                  <h3 className="font-display text-base font-semibold text-white">
                    {photo.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                    {photo.caption}
                  </p>
                </div>
              </button>
              </ParallaxCard>
            ))}
          </div>
        </section>

        <GalleryLightbox
          items={state.gallery}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />

        {/* SERVICE-ONLY OFFERINGS CARDS */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.18em]"
                style={{ color: state.accent }}
              >
                Qué incluye · {state.name}
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
                Opciones disponibles en {state.name}
              </h2>
            </div>
            <span className="text-xs text-white/60">
              50% anticipo · Entrega regular 24 horas hábiles en Col. Obrera, CDMX
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {state.realOfferings.map((item, idx) => (
              <ParallaxCard
                key={item.id}
                distance={idx === 1 ? -14 : 16}
                className="h-full"
              >
              <div
                style={{ "--card-glow": state.glowRgba } as React.CSSProperties}
                className="apple-glass flex h-full flex-col justify-between rounded-[26px] p-6"
              >
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: state.accent }}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {item.highlight}
                  </span>
                  <h3 className="font-display mt-4 text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/75">
                    {item.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleStateWhatsApp(item.title)}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-[#38bdf8]/45 bg-[#f1f7ff]/12 px-4 py-2.5 text-xs font-semibold text-[#f4f8fd] transition hover:border-[#38bdf8] hover:bg-[#38bdf8] hover:text-[#0a1019]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Cotizar esta opción</span>
                </button>
              </div>
              </ParallaxCard>
            ))}
          </div>
        </section>

        {/* ONLY ON ASESOR PAGE: QUICK DIAGNOSTIC */}
        {stateId === "asesor" ? <BusinessScanner /> : null}
      </div>
    </main>
  );
}
