import {
  CITY_ROUTES,
  CITY_STATES,
  CityRoutePath,
  CityStateId,
} from "@/lib/city/adba-city";
import {
  getLivingCitySnapshot,
  LivingCitySnapshot,
} from "@/lib/city/living-city-director";
import { HeroId, SeasonEventId } from "@/lib/experience-os/types";

export interface GlobalWeeklyPulse {
  id: string;
  title: string;
  subtitle: string;
  focusStateId: CityStateId;
  accent: string;
}

export interface NarrativeClimate {
  label: string;
  hint: string;
  stateId: CityStateId;
}

export interface StateDailyActivity {
  stateId: CityStateId;
  currentFocus: string;
  storyOfTheDay: {
    headline: string;
    before: string;
    after: string;
  };
  statusBadge: string;
}

export interface CityAutonomousPulse {
  generatedAtIso: string;
  globalPulse: GlobalWeeklyPulse;
  narrativeClimate: NarrativeClimate;
  snapshot: LivingCitySnapshot;
  stateActivities: Record<CityStateId, StateDailyActivity>;
}

const GLOBAL_WEEKLY_PULSES: GlobalWeeklyPulse[] = [
  {
    id: "semana-web",
    title: "Semana Digital",
    subtitle: "Enfoque en Páginas Web MX, SEO en Google CDMX y WhatsApp.",
    focusStateId: "web",
    accent: "#56b4e9",
  },
  {
    id: "semana-marca",
    title: "Semana Marca",
    subtitle: "Enfoque en Logotipos vectoriales, Manual Pantone y tarjetas.",
    focusStateId: "marca",
    accent: "#6bb34a",
  },
  {
    id: "semana-textil",
    title: "Semana DTF Textil",
    subtitle: "Enfoque en playeras, sudaderas y gorras en todos los colores.",
    focusStateId: "textil",
    accent: "#e52521",
  },
  {
    id: "semana-uv",
    title: "Semana DTF UV & Promocionales",
    subtitle: "Enfoque en termos, tazas, plumas, libretas curpiel y relieve 3D.",
    focusStateId: "uv",
    accent: "#e11d74",
  },
];

const NARRATIVE_CLIMATES: NarrativeClimate[] = [
  {
    label: "Día Digital",
    hint: "Visibilidad en Google CDMX, sitios veloces y cierres por WhatsApp.",
    stateId: "web",
  },
  {
    label: "Día Marca",
    hint: "Credibilidad, logotipos vectoriales y papelería con carácter.",
    stateId: "marca",
  },
  {
    label: "Día Personalización",
    hint: "DTF UV 3D en termos, tazas y plumas + DTF Textil en prendas.",
    stateId: "uv",
  },
  {
    label: "Día Textil",
    hint: "Playeras negras, blancas y de colores con estampado elástico HD.",
    stateId: "textil",
  },
];

const STATE_STORIES_POOL: Record<
  CityStateId,
  {
    focus: string;
    badge: string;
    stories: { headline: string; before: string; after: string }[];
  }
> = {
  web: {
    focus: "5 Paquetes Web MX + SEO CDMX",
    badge: "Servicio Estrella",
    stories: [
      {
        headline: "Cómo un consultorio empezó a recibir citas desde Google CDMX",
        before: "Dependía únicamente de recomendaciones boca a boca.",
        after: "Página web veloz con Dominio, Hosting, SSL y botón directo a WhatsApp.",
      },
    ],
  },
  impresion: {
    focus: "Konica Minolta 33 a 120 cm a Todo Color",
    badge: "Prensa Digital",
    stories: [
      {
        headline: "Pliegos panorámicos 33×120 cm y papelería con color exacto en 24 horas hábiles",
        before: "Tirajes pequeños imposibles en offset o con colores apagados.",
        after: "Impresión Konica Minolta de alta definición en couché, sulfatada y adhesivo.",
      },
    ],
  },
  marca: {
    focus: "Logotipos, Tarjetas & Redes",
    badge: "Pre-prensa",
    stories: [
      {
        headline: "Cómo una cafetería pasó de una idea a una identidad completa",
        before: "Nombre sin logo ni colores definidos para impresos o redes.",
        after: "Logotipo vectorial editable, Manual Pantone y tarjetas mate/brillo.",
      },
    ],
  },
  uv: {
    focus: "Termos, Vasos y Tazas DTF UV 3D",
    badge: "Entrega 24 horas hábiles",
    stories: [
      {
        headline: "Termos corporativos que los clientes conservan todo el año",
        before: "Termos lisos sin identidad ni recordación de marca.",
        after: "Barniz brillante en relieve 3D resistente al agua y uso diario.",
      },
    ],
  },
  textil: {
    focus: "Playeras, Sudaderas & Gorras",
    badge: "Metro o Maquila",
    stories: [
      {
        headline: "Uniformes con carácter para cafeterías y marcas locales",
        before: "Prendas sin uniformidad ni estampado duradero.",
        after: "Playeras y gorras en DTF Textil elástico que no se agrieta al lavar.",
      },
    ],
  },
  promocionales: {
    focus: "Termos, Tazas, Libretas & USBs",
    badge: "Catálogo Corporativo",
    stories: [
      {
        headline: "Regalos corporativos que refuerzan tu marca en cada junta",
        before: "Artículos genéricos sin coherencia ni personalización.",
        after: "Termos insulados, libretas curpiel, plumas de aluminio y USBs con tu logo.",
      },
    ],
  },
  soporte: {
    focus: "Programas, Formateo, SSD & RAM",
    badge: "Soporte Técnico",
    stories: [
      {
        headline: "Estaciones de diseño y oficina trabajando al máximo rendimiento",
        before: "Equipos lentos, con virus o sin paquetería actualizada.",
        after: "Formateo limpio, programas listos y actualización de SSD y RAM.",
      },
    ],
  },
  asesor: {
    focus: "Diagnóstico en 5s + WhatsApp",
    badge: "Orientación",
    stories: [
      {
        headline: "De 'no sé por dónde empezar' a tener un plan claro en minutos",
        before: "Dudas sobre qué servicio conviene priorizar primero.",
        after: "Diagnóstico guardado en Mi Proyecto y enviado directo a WhatsApp.",
      },
    ],
  },
};

export function getAutonomousCityPulse(
  activeEvent: SeasonEventId = "normal",
  now: Date = new Date()
): CityAutonomousPulse {
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / 86400000
  );
  const weekOfYear = Math.ceil(dayOfYear / 7);

  const globalPulse =
    GLOBAL_WEEKLY_PULSES[weekOfYear % GLOBAL_WEEKLY_PULSES.length];
  const narrativeClimate =
    NARRATIVE_CLIMATES[dayOfYear % NARRATIVE_CLIMATES.length];
  const snapshot = getLivingCitySnapshot(activeEvent, now);

  const stateActivities = {} as Record<CityStateId, StateDailyActivity>;
  (Object.keys(STATE_STORIES_POOL) as CityStateId[]).forEach(
    (stateId, idx) => {
      const pool = STATE_STORIES_POOL[stateId];
      const story = pool.stories[(dayOfYear + idx) % pool.stories.length];
      stateActivities[stateId] = {
        stateId,
        currentFocus: pool.focus,
        storyOfTheDay: story,
        statusBadge: pool.badge,
      };
    }
  );

  return {
    generatedAtIso: now.toISOString(),
    globalPulse,
    narrativeClimate,
    snapshot,
    stateActivities,
  };
}

export function getContextualRecommendation(primaryIntent: HeroId): {
  prompt: string;
  headline: string;
  targetRoute: string;
  targetLabel: string;
} {
  switch (primaryIntent) {
    case "web":
      return {
        prompt: "Tal vez te interese",
        headline:
          "Cómo un negocio local consigue clientes nuevos con su página web en CDMX",
        targetRoute: "/estados/web",
        targetLabel: "Ver Páginas Web",
      };
    case "branding":
      return {
        prompt: "Tal vez te interese",
        headline:
          "Cómo pasar de una idea inicial a una identidad seria con tarjetas y Manual Pantone",
        targetRoute: "/estados/marca",
        targetLabel: "Ver Diseño Gráfico",
      };
    case "dtf_uv":
      return {
        prompt: "Tal vez te interese",
        headline:
          "Termos, vasos y libretas en DTF UV 3D que tus clientes conservan todos los días",
        targetRoute: "/estados/uv",
        targetLabel: "Ver DTF UV",
      };
    case "dtf_textil":
      return {
        prompt: "Tal vez te interese",
        headline:
          "Playeras, sudaderas y gorras en DTF Textil duradero por metro o maquila",
        targetRoute: "/estados/textil",
        targetLabel: "Ver DTF Textil",
      };
    default: {
      const route: CityRoutePath = CITY_ROUTES[0];
      return {
        prompt: "Ruta sugerida",
        headline: `${route.goal}: ${route.subtitle}`,
        targetRoute: CITY_STATES.asesor.route,
        targetLabel: "Hablar con Asesor",
      };
    }
  }
}
