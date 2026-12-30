"use client";

import { useEffect } from "react";

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface NavigatorModelContext {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  unregisterTool?: (name: string) => void;
}

const ADBA_SERVICES = [
  {
    id: "marca",
    name: "Diseño Gráfico y Branding",
    url: "https://www.adbadiseno.com/estados/marca/",
    delivery: "24 horas hábiles",
    summary: "Logotipos vectoriales, manual Pantone, tarjetas y redes sociales.",
  },
  {
    id: "web",
    name: "Páginas Web en México",
    url: "https://www.adbadiseno.com/estados/web/",
    delivery: "5–15 días hábiles",
    summary: "5 paquetes desde $3,500 MXN + IVA con 5 demos en vivo.",
  },
  {
    id: "impresion",
    name: "Impresión Digital Konica Minolta",
    url: "https://www.adbadiseno.com/estados/impresion/",
    delivery: "24 horas hábiles",
    summary: "Prensa CMYK desde 33×48 cm hasta panorámico 33×120 cm en couché 300g, sulfatada, opalina y adhesivo.",
  },
  {
    id: "uv",
    name: "DTF UV 3D para Rígidos",
    url: "https://www.adbadiseno.com/estados/uv/",
    delivery: "24 horas hábiles",
    summary: "Relieve brillante con barniz, sin calor, resistente al agua para termos, tazas, vidrio y metal.",
  },
  {
    id: "textil",
    name: "DTF Textil HD",
    url: "https://www.adbadiseno.com/estados/textil/",
    delivery: "24 horas hábiles",
    summary: "Base blanca opaca y tacto suave para playeras negras/blancas, hoodies, gorras y por metro lineal.",
  },
  {
    id: "promocionales",
    name: "Artículos Promocionales",
    url: "https://www.adbadiseno.com/estados/promocionales/",
    delivery: "24 horas hábiles",
    summary: "Termos matte/acero, libretas, plumas y kits corporativos por volumen.",
  },
  {
    id: "soporte",
    name: "Soporte PC",
    url: "https://www.adbadiseno.com/estados/soporte/",
    delivery: "24 horas hábiles",
    summary: "Actualización SSD/RAM, mantenimiento y paquetería profesional de diseño.",
  },
];

const ADBA_WEB_PACKAGES = [
  { id: "inicial", name: "Inicial / Emprendedor", priceMxn: 3500, tax: "+ IVA", firstYearIncluded: true, demoUrl: "https://www.adbadiseno.com/demos/inicial/" },
  { id: "wordpress", name: "WordPress Autoadministrable", priceMxn: 5500, tax: "+ IVA", firstYearIncluded: true, demoUrl: "https://www.adbadiseno.com/demos/wordpress/" },
  { id: "pyme_ia", name: "Pyme Pro + Agente IA 24/7", priceMxn: 7500, tax: "+ IVA", firstYearIncluded: true, popular: true, demoUrl: "https://www.adbadiseno.com/demos/pyme_ia/" },
  { id: "tienda", name: "Tienda Virtual E-Commerce", priceMxn: 10500, tax: "+ IVA", firstYearIncluded: true, demoUrl: "https://www.adbadiseno.com/demos/tienda/" },
  { id: "medida", name: "Shopify / Sistemas a Medida", priceMxn: 14500, note: "Desde $14,500 + IVA", tax: "+ IVA", firstYearIncluded: false, demoUrl: "https://www.adbadiseno.com/demos/medida/" },
];

export function WebMcpRegistry() {
  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const nav = navigator as Navigator & { modelContext?: NavigatorModelContext };
    const mc = nav.modelContext;
    if (!mc || typeof mc.registerTool !== "function") return;

    const registeredNames: string[] = [];

    const tools: WebMcpToolDefinition[] = [
      {
        name: "list_adba_services",
        description:
          "Devuelve los 7 servicios oficiales de ADBA Diseño (Col. Obrera, CDMX) con URLs, tiempos de entrega y características.",
        inputSchema: {
          type: "object",
          properties: {},
          additionalProperties: false,
        },
        execute: async () => ({
          studio: "ADBA Diseño (Arte Digital Impresión Digital y Pre-prensa)",
          location: "José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX",
          services: ADBA_SERVICES,
        }),
      },
      {
        name: "get_adba_web_packages",
        description:
          "Obtiene los 5 paquetes de Páginas Web en México de ADBA Diseño con precios en MXN (+ IVA) y URLs de demos en vivo.",
        inputSchema: {
          type: "object",
          properties: {},
          additionalProperties: false,
        },
        execute: async () => ({
          currency: "MXN",
          taxNote: "Todos los precios son más IVA (+ IVA).",
          packages: ADBA_WEB_PACKAGES,
        }),
      },
      {
        name: "quote_adba_whatsapp",
        description:
          "Genera un mensaje y enlace directo de WhatsApp para cotizar cualquier servicio o paquete web con ADBA Diseño.",
        inputSchema: {
          type: "object",
          properties: {
            service: {
              type: "string",
              description:
                "Servicio a cotizar: marca, web, impresion, uv, textil, promocionales o soporte",
            },
            details: {
              type: "string",
              description: "Cantidad, medidas, sustrato o nombre del paquete",
            },
          },
          required: ["service"],
        },
        execute: async (input) => {
          const service = String(input?.service || "general").trim();
          const details = String(input?.details || "").trim();
          const text = `Hola ADBA Diseño, quiero cotizar ${service}${details ? ` (${details})` : ""}.`;
          return {
            whatsappNumber: "+52 55 8393 8608",
            email: "artur@adbadiseno.com",
            whatsappUrl: `https://wa.me/525583938608?text=${encodeURIComponent(text)}`,
            shortUrl: "https://www.adbadiseno.com/w/",
          };
        },
      },
    ];

    try {
      for (const tool of tools) {
        mc.registerTool(tool);
        registeredNames.push(tool.name);
      }
    } catch {
      // Non-blocking if browser implementation differs
    }

    return () => {
      if (typeof mc.unregisterTool === "function") {
        for (const name of registeredNames) {
          try {
            mc.unregisterTool(name);
          } catch {
            // Ignore cleanup errors
          }
        }
      }
    };
  }, []);

  return null;
}
