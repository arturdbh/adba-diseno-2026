import { AgentMessage, AgentType, ConversionState } from "./types";

/* ============================================================
   AGENT DIRECTOR — Orquestador IA (100% servicios reales ADBA ad)
   - CERO Lonas ni Viniles.
   - Precios reales de los 5 paquetes web de www.adbadiseno.com.
   - Impresión Digital Konica Minolta de 33×48 cm hasta 33×120 cm.
   ============================================================ */

export interface AgentProfile {
  type: AgentType;
  name: string;
  role: string;
  accent: string;
  specialty: string;
}

export const AGENT_PROFILES: Record<AgentType, AgentProfile> = {
  [AgentType.COMMERCE]: {
    type: AgentType.COMMERCE,
    name: "Asesor Comercial",
    role: "Precios · Paquetes · WhatsApp",
    accent: "#56b4e9",
    specialty: "Precios, tiempos de entrega 24 horas hábiles, volúmenes y cotizaciones.",
  },
  [AgentType.CREATIVE]: {
    type: AgentType.CREATIVE,
    name: "Asesor Creativo",
    role: "Diseño Gráfico · Logo · Redes",
    accent: "#6bb34a",
    specialty:
      "Logotipos vectoriales, Manual de Marca Pantone, tarjetas mate/brillo, volantes y redes.",
  },
  [AgentType.TECHNICAL]: {
    type: AgentType.TECHNICAL,
    name: "Asesor de Producción",
    role: "Konica Minolta · DTF UV · DTF Textil",
    accent: "#f58220",
    specialty:
      "Impresión Digital 33–120 cm, DTF UV 3D en rígidos, DTF Textil y archivos 300 DPI.",
  },
  [AgentType.WEB]: {
    type: AgentType.WEB,
    name: "Asesor Web & Soporte PC",
    role: "Páginas Web MX · SEO · Soporte PC",
    accent: "#7c3aed",
    specialty:
      "5 Paquetes oficiales de Páginas Web en México, SEO local CDMX y soporte técnico PC.",
  },
  [AgentType.CURATOR]: {
    type: AgentType.CURATOR,
    name: "Asesor de Proyectos",
    role: "Orientación · Taller CDMX",
    accent: "#e11d74",
    specialty: "Recomendación de servicios exactos según tu negocio.",
  },
};

export function routeQuestionToAgent(input: string): AgentType {
  const q = input.toLowerCase();

  if (
    /(web|página|pagina|sitio|seo|dominio|hosting|landing|google|tienda|shopify|pc|computadora|laptop|ssd|ram|formateo|virus)/.test(
      q
    )
  ) {
    return AgentType.WEB;
  }

  if (
    /(dtf|uv|textil|termo|taza|pluma|playera|gorra|mandil|sudadera|tote|konica|minolta|33|120|impresi|tabloide|archivo|vector|cmyk|png|formato|dpi)/.test(
      q
    )
  ) {
    return AgentType.TECHNICAL;
  }

  if (
    /(logo|marca|branding|color|tipografía|tipografia|diseño|diseno|identidad|tarjeta|volante|folleto|redes)/.test(
      q
    )
  ) {
    return AgentType.CREATIVE;
  }

  return AgentType.COMMERCE;
}

export function generateAgentReply(
  input: string,
  conversionState: ConversionState
): AgentMessage {
  const agentType = routeQuestionToAgent(input);
  const profile = AGENT_PROFILES[agentType];
  const q = input.toLowerCase();

  let content = "";
  let suggestedAction: AgentMessage["suggestedAction"];

  switch (agentType) {
    case AgentType.WEB:
      if (/(pc|computadora|laptop|ssd|ram|formateo|virus|programa)/.test(q)) {
        content =
          "En Soporte PC realizamos instalación de programas de diseño, arquitectura y oficina, formateo limpio con respaldo, eliminación de virus y actualización de disco SSD, memoria RAM y pasta térmica en Col. Obrera, CDMX.";
        suggestedAction = { label: "Ver Soporte PC", targetSection: "/estados/soporte" };
      } else if (/(mantenimiento|poliza|póliza|renovacion|renovación|respaldo)/.test(q)) {
        content =
          "Nuestros planes de Mantenimiento Web (+ IVA): Esencial $650/mes ($6,500/año) con seguridad, SSL, respaldos semanales y 2 ajustes menores/mes; Tienda/Pro $1,500/mes ($15,000/año) con respaldos diarios y 4 ajustes/mes; o Soporte por evento $550/hora. No incluye renovación de dominio/hosting del 2.º año, rediseños totales, nuevas funciones a medida ni campañas Ads.";
        suggestedAction = { label: "Ver Mantenimiento Web", targetSection: "/estados/web" };
      } else {
        content =
          "Nuestros 5 Paquetes Oficiales de Páginas Web en México (todos + IVA; Dominio .com + Hosting + SSL incluidos el 1er año en paquetes 1 al 4): Inicial/Emprendedor $3,500 + IVA, Gestor WordPress $5,500 + IVA, Completo Pyme Pro con Agente IA $7,500 + IVA (el más vendido), Tienda Virtual Pyme $10,500 + IVA, y Tienda Shopify / Sistemas a Medida desde $14,500 + IVA.";
        suggestedAction = { label: "Ver Paquetes Web", targetSection: "/estados/web" };
      }
      break;

    case AgentType.TECHNICAL:
      if (/(uv|termo|vaso|taza|pluma|acrilico|acrílico)/.test(q)) {
        content =
          "El DTF UV estampa tu logo con barniz brillante en relieve 3D sin calor ni planchado sobre termos de acero, tazas, vasos de cristal, plumas metálicas, madera y acrílico. Puedes subir tu logotipo y probarlo en vivo en nuestra página de DTF UV (entregas 24 horas hábiles en Col. Obrera).";
        suggestedAction = { label: "Probar DTF UV", targetSection: "/estados/uv" };
      } else if (/(textil|playera|sudadera|gorra|mandil|tote|ropa|metro)/.test(q)) {
        content =
          "Nuestro DTF Textil usa poliamida elástica de máxima durabilidad para playeras, gorras, mandiles, sudaderas y tote bags en negro, blanco y colores. No se agrieta ni despinta; disponible por metro lineal o prenda maquilada en 24 horas hábiles.";
        suggestedAction = { label: "Probar DTF Textil", targetSection: "/estados/textil" };
      } else {
        content =
          "En Impresión Digital contamos con prensa Konica Minolta a todo color desde carta y tabloide rebasado (33 × 48 cm) hasta formato panorámico largo de 33 × 120 cm en couché 150–300g, sulfatada, opalina y papel adhesivo. Recibimos vectores (AI, PDF, SVG) o PNG 300 DPI CMYK con entrega en 24 horas hábiles.";
        suggestedAction = { label: "Ver Impresión Digital", targetSection: "/estados/impresion" };
      }
      break;

    case AgentType.CREATIVE:
      content =
        "En Diseño Gráfico desarrollamos tu logotipo vectorial editable (AI, PDF, SVG, PNG), Manual de Marca con códigos Pantone/CMYK, tarjetas mate o brillo, volantes, folletos y artes para redes sociales listos para imprenta o digital.";
      suggestedAction = { label: "Ver Diseño Gráfico", targetSection: "/estados/marca" };
      break;

    default: {
      const urgencyNote =
        conversionState === ConversionState.BUYER ||
        conversionState === ConversionState.HOT_LEAD
          ? " Trabajamos con 50% anticipo y 50% al entregar, vigencia de cotización de 15 días."
          : "";
      content = `En ADBA ad (Col. Obrera, CDMX) trabajamos 7 líneas reales: Diseño Gráfico, Impresión Digital Konica Minolta (33 a 120 cm a todo color), DTF UV 3D, DTF Textil (playeras, gorras, mandiles, sudaderas, tote bags), Artículos Promocionales, Soporte PC y Páginas Web MX.${urgencyNote} Pregúntame el precio de cualquier producto o escríbenos por WhatsApp (55 8393 8608).`;
      suggestedAction = { label: "Ver Servicios", targetSection: "/#servicios-directos" };
      break;
    }
  }

  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender: "agent",
    agentType,
    agentName: profile.name,
    agentRole: profile.role,
    content,
    suggestedAction,
    timestamp: new Date().toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}
