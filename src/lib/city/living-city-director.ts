import {
  CITY_ROUTES,
  CITY_STATES,
  CityRoutePath,
  CityStateId,
} from "@/lib/city/adba-city";
import { PORTFOLIO_ITEMS } from "@/lib/experience-os/catalog-data";
import { PortfolioItem, SeasonEventId } from "@/lib/experience-os/types";

export type CityWeatherPhase = "Amanecer" | "Día" | "Atardecer" | "Noche";

export interface StateVisualLaw {
  concept: string;
  emotion: string;
  paletteLabel: string;
  bgGradient: string;
  surfaceTint: string;
  accentPrimary: string;
  accentSecondary: string;
  localOfferTitle: string;
  localOfferBadge: string;
  seasonalEventCopy: Record<SeasonEventId, string>;
}

export const STATE_VISUAL_LAWS: Record<CityStateId, StateVisualLaw> = {
  web: {
    concept: "La Ciudad que nunca duerme",
    emotion: "Mi negocio funciona aunque yo no esté conectado.",
    paletteLabel: "Negro · Azul Cielo · Índigo",
    bgGradient:
      "radial-gradient(ellipse 75% 55% at 80% 10%, rgba(86, 180, 233, 0.24) 0%, rgba(91, 75, 158, 0.14) 40%, transparent 72%)",
    surfaceTint: "rgba(86, 180, 233, 0.08)",
    accentPrimary: "#56b4e9",
    accentSecondary: "#5b4b9e",
    localOfferTitle: "Dominio, Hosting y certificado SSL incluidos en los 5 Paquetes MX",
    localOfferBadge: "Páginas Web MX",
    seasonalEventCopy: {
      normal: "Sitios rápidos con SEO en Google CDMX y WhatsApp directo",
      navidad: "Landings navideñas rápidas para captar pedidos de temporada",
      buen_fin: "Páginas de oferta de alta velocidad para campañas Buen Fin",
      aniversario: "Paquetes Web Oficiales con optimización SEO prioritaria",
      lanzamiento_web: "Dominio, Hosting, SSL y botón WhatsApp incluidos",
    },
  },
  impresion: {
    concept: "Prensa Digital Konica Minolta",
    emotion: "Color exacto desde 33 hasta 120 cm sin esperar placas.",
    paletteLabel: "Negro · Naranja · Oro",
    bgGradient:
      "radial-gradient(ellipse 75% 55% at 40% 15%, rgba(245, 130, 32, 0.24) 0%, rgba(247, 198, 36, 0.12) 45%, transparent 72%)",
    surfaceTint: "rgba(245, 130, 32, 0.08)",
    accentPrimary: "#f58220",
    accentSecondary: "#f7c624",
    localOfferTitle: "Prensa Konica Minolta a todo color · Desde tabloide 33×48 cm hasta banner 33×120 cm",
    localOfferBadge: "Konica Minolta",
    seasonalEventCopy: {
      normal: "Impresión digital láser a todo color en couché, sulfatada, opalina y adhesivo",
      navidad: "Tarjetas, calendarios, catálogos y pliegos panorámicos de temporada",
      buen_fin: "Volantes, folletos y cenefas hasta 120 cm con entrega express",
      aniversario: "Calibración de color y prueba rápida en taller Col. Obrera",
      lanzamiento_web: "Impresos a todo color con QR directo a tu sitio web",
    },
  },
  marca: {
    concept: "La Sala de Identidad",
    emotion: "Mi negocio puede verse serio y memorable.",
    paletteLabel: "Negro · Verde Hoja · Azul Cielo",
    bgGradient:
      "radial-gradient(ellipse 70% 50% at 25% 15%, rgba(107, 179, 74, 0.22) 0%, rgba(86, 180, 233, 0.08) 45%, transparent 72%)",
    surfaceTint: "rgba(107, 179, 74, 0.08)",
    accentPrimary: "#6bb34a",
    accentSecondary: "#56b4e9",
    localOfferTitle: "Logotipo vectorial editable + Tarjetas mate/brillo con pre-prensa incluida",
    localOfferBadge: "Diseño Gráfico",
    seasonalEventCopy: {
      normal: "Identidad visual completa lista para imprenta y digital",
      navidad: "Renueva tu marca antes del cierre de año con Manual Pantone",
      buen_fin: "Paquete Logotipo + Tarjetas Mate/Brillo + Artes para redes",
      aniversario: "Revisión gratuita de identidad y archivos vectoriales",
      lanzamiento_web: "Identidad calibrada para web, redes y papelería",
    },
  },
  uv: {
    concept: "La Galería de la Recordación",
    emotion: "Mi marca puede estar en todas partes.",
    paletteLabel: "Negro · Violeta · Magenta",
    bgGradient:
      "radial-gradient(ellipse 75% 55% at 70% 15%, rgba(225, 29, 116, 0.26) 0%, rgba(124, 58, 237, 0.14) 40%, transparent 72%)",
    surfaceTint: "rgba(225, 29, 116, 0.08)",
    accentPrimary: "#e11d74",
    accentSecondary: "#7c3aed",
    localOfferTitle: "DTF UV 3D en Termos, Vasos y Tazas · Entrega 24 horas hábiles en Col. Obrera",
    localOfferBadge: "DTF UV 3D",
    seasonalEventCopy: {
      normal: "Barniz brillante con relieve 3D resistente al agua y rasguños",
      navidad: "Termos insulados, tazas y vasos para regalos corporativos",
      buen_fin: "Precios especiales por volumen en termos y DTF UV",
      aniversario: "Personalización DTF UV 3D sin costo de placas",
      lanzamiento_web: "Complementa tu marca digital con termos y tazas 3D",
    },
  },
  textil: {
    concept: "El Vestidor de la Marca",
    emotion: "Mi equipo puede representar mejor mi negocio.",
    paletteLabel: "Negro · Carmesí · Magenta",
    bgGradient:
      "radial-gradient(ellipse 70% 50% at 50% 10%, rgba(229, 37, 33, 0.24) 0%, rgba(194, 24, 91, 0.12) 45%, transparent 72%)",
    surfaceTint: "rgba(229, 37, 33, 0.08)",
    accentPrimary: "#e52521",
    accentSecondary: "#e11d74",
    localOfferTitle: "DTF Textil por metro lineal o prenda maquilada · Playeras, sudaderas y gorras",
    localOfferBadge: "DTF Textil",
    seasonalEventCopy: {
      normal: "Colores vivos en prendas oscuras y claras que no se agrietan",
      navidad: "Sudaderas personalizadas para tu equipo de invierno",
      buen_fin: "Descuento por volumen en uniformes y playeras DTF Textil",
      aniversario: "Prueba de color y revisión de archivo sin costo",
      lanzamiento_web: "Viste a tu equipo en sintonía con tu nueva imagen",
    },
  },
  promocionales: {
    concept: "Colección Corporativa",
    emotion: "Regalos útiles que mantienen tu marca presente.",
    paletteLabel: "Negro · Oro · Ámbar",
    bgGradient:
      "radial-gradient(ellipse 75% 55% at 25% 15%, rgba(247, 198, 36, 0.22) 0%, rgba(245, 130, 32, 0.14) 40%, transparent 72%)",
    surfaceTint: "rgba(247, 198, 36, 0.08)",
    accentPrimary: "#f7c624",
    accentSecondary: "#f58220",
    localOfferTitle: "Termos, tazas, libretas curpiel, plumas de aluminio y USBs con tu logo",
    localOfferBadge: "Promocionales",
    seasonalEventCopy: {
      normal: "Catálogo corporativo personalizado con grabado o DTF UV 3D",
      navidad: "Regalos empresariales listos en 24 horas hábiles en Col. Obrera",
      buen_fin: "Precios especiales de mayoreo en promocionales con logo",
      aniversario: "Asesoría gratuita para armar tus kits de regalo",
      lanzamiento_web: "Artículos promocionales alineados a tu identidad",
    },
  },
  soporte: {
    concept: "Laboratorio de Cómputo",
    emotion: "Mis equipos trabajan rápidos y sin fallas.",
    paletteLabel: "Negro · Azul Cielo · Esmeralda",
    bgGradient:
      "radial-gradient(ellipse 75% 55% at 75% 15%, rgba(86, 180, 233, 0.24) 0%, rgba(107, 179, 74, 0.14) 40%, transparent 72%)",
    surfaceTint: "rgba(86, 180, 233, 0.08)",
    accentPrimary: "#56b4e9",
    accentSecondary: "#6bb34a",
    localOfferTitle: "Programas de diseño/oficina, formateo limpio, limpieza de virus y upgrade SSD/RAM",
    localOfferBadge: "Soporte PC",
    seasonalEventCopy: {
      normal: "Mantenimiento preventivo, software especializado y velocidad real",
      navidad: "Deja tus equipos listos y veloces para iniciar el año",
      buen_fin: "Optimización y actualización SSD/RAM con diagnóstico ágil",
      aniversario: "Revisión técnica de rendimiento para equipos de trabajo",
      lanzamiento_web: "Tu PC al 100% para operar tu negocio digital",
    },
  },
  asesor: {
    concept: "Centro de Orientación",
    emotion: "Ahora entiendo qué necesito.",
    paletteLabel: "Negro · Espectro ADBA",
    bgGradient:
      "radial-gradient(ellipse 75% 55% at 50% 10%, rgba(86, 180, 233, 0.22) 0%, rgba(225, 29, 116, 0.12) 45%, transparent 72%)",
    surfaceTint: "rgba(86, 180, 233, 0.08)",
    accentPrimary: "#56b4e9",
    accentSecondary: "#e11d74",
    localOfferTitle: "Diagnóstico inmediato y revisión gratuita de tus archivos de diseño",
    localOfferBadge: "Asesoría Directa",
    seasonalEventCopy: {
      normal: "Orientación directa para convertir tu idea en un plan claro",
      navidad: "Planea tus regalos corporativos y campañas de temporada",
      buen_fin: "Define qué producir primero para aprovechar la temporada",
      aniversario: "Atención directa con el equipo de taller en Col. Obrera",
      lanzamiento_web: "Plan paso a paso para lanzar tu presencia digital",
    },
  },
};

export interface LivingCitySnapshot {
  weather: CityWeatherPhase;
  seasonLabel: string;
  dateLabel: string;
  projectOfTheDay: PortfolioItem;
  storyOfTheDay: {
    title: string;
    transformation: string;
    stateId: CityStateId;
  };
  weeklyRoute: CityRoutePath;
  activeCityEvent: SeasonEventId;
}

const DAILY_STORIES: {
  title: string;
  transformation: string;
  stateId: CityStateId;
}[] = [
  {
    title: "De un local sencillo a una marca reconocible",
    transformation:
      "Logotipo vectorial, tarjetas mate/brillo, termos DTF UV 3D, playeras y página web.",
    stateId: "marca",
  },
  {
    title: "De depender de recomendaciones a recibir clientes desde Google",
    transformation:
      "Página Web MX con Dominio, Hosting, SSL, SEO en CDMX y contacto directo por WhatsApp.",
    stateId: "web",
  },
  {
    title: "De un termo genérico a un promocional con relieve 3D que sí conservan",
    transformation:
      "Estampado DTF UV con barniz brillante resistente al agua sobre termos de acero y vasos.",
    stateId: "uv",
  },
  {
    title: "De ropa sin identidad a un equipo que representa tu marca",
    transformation:
      "Playeras, sudaderas y gorras en DTF Textil elástico de colores vivos y larga duración.",
    stateId: "textil",
  },
  {
    title: "Equipos lentos convertidos en estaciones de trabajo veloces",
    transformation:
      "Instalación de programas de diseño/oficina, formateo limpio y actualización SSD/RAM.",
    stateId: "soporte",
  },
];

const CITY_SEASONS = [
  "Temporada Emprendedores",
  "Temporada Digital & Web",
  "Temporada Promocionales UV",
  "Temporada Imagen & Marca",
  "Temporada Textil HD",
];

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export function resolveVisualWeather(hour: number): CityWeatherPhase {
  if (hour >= 6 && hour < 12) return "Amanecer";
  if (hour >= 12 && hour < 18) return "Día";
  if (hour >= 18 && hour < 21) return "Atardecer";
  return "Noche";
}

export function getLivingCitySnapshot(
  activeEvent: SeasonEventId = "normal",
  now: Date = new Date()
): LivingCitySnapshot {
  const dayNum = getDayOfYear(now);
  const weekNum = Math.ceil(dayNum / 7);
  const weather = resolveVisualWeather(now.getHours());

  const projectOfTheDay = PORTFOLIO_ITEMS[dayNum % PORTFOLIO_ITEMS.length];
  const storyOfTheDay = DAILY_STORIES[dayNum % DAILY_STORIES.length];
  const weeklyRoute = CITY_ROUTES[weekNum % CITY_ROUTES.length];
  const seasonLabel =
    activeEvent === "navidad"
      ? "Temporada Navideña"
      : activeEvent === "buen_fin"
        ? "Temporada Buen Fin"
        : activeEvent === "aniversario"
          ? "Aniversario ADBA"
          : CITY_SEASONS[weekNum % CITY_SEASONS.length];

  const dateLabel = now.toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return {
    weather,
    seasonLabel,
    dateLabel,
    projectOfTheDay,
    storyOfTheDay,
    weeklyRoute,
    activeCityEvent: activeEvent,
  };
}

export function getPromotionPackage(params: {
  stateId: CityStateId;
  globalOfferTitle?: string;
  activeEvent: SeasonEventId;
}) {
  const visualLaw = STATE_VISUAL_LAWS[params.stateId];
  const state = CITY_STATES[params.stateId];
  return {
    globalOffer:
      params.globalOfferTitle ||
      "Producción en 24 horas hábiles en Col. Obrera · 50% anticipo",
    localOfferTitle: visualLaw.localOfferTitle,
    localOfferBadge: visualLaw.localOfferBadge,
    seasonalNote: visualLaw.seasonalEventCopy[params.activeEvent],
    stateAccent: visualLaw.accentPrimary,
    stateName: state.name,
  };
}
