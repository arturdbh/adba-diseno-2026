import type { Metadata, Viewport } from "next";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { MobileAppShell } from "@/components/MobileAppShell";
import { WebMcpRegistry } from "@/components/WebMcpRegistry";
import { ExperienceProvider } from "@/context/ExperienceProvider";
import { SiteContentProvider } from "@/context/SiteContentProvider";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#111a27",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.adbadiseno.com"),
  title: "ADBA Diseño CDMX | Web, Impresión Konica, DTF y Promos",
  description:
    "Estudio en Col. Obrera, CDMX: Diseño Gráfico, Páginas Web, Impresión Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales y Soporte PC.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ADBA Diseño",
  },
  alternates: {
    canonical: "https://www.adbadiseno.com/",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
  keywords: [
    "paginas web mexico",
    "impresion digital konica minolta cdmx",
    "dtf uv",
    "dtf textil",
    "diseno grafico cdmx",
    "articulos promocionales",
    "termos personalizados",
    "soporte pc cdmx",
  ],
  openGraph: {
    title: "ADBA Diseño CDMX | Web, Impresión Konica, DTF y Promos",
    description:
      "Diseño Gráfico, Páginas Web MX, Impresión Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales y Soporte PC en Col. Obrera, CDMX.",
    url: "https://www.adbadiseno.com/",
    siteName: "ADBA Diseño",
    locale: "es_MX",
    type: "website",
    images: [
      {
        url: "/images/svc3d-web-1.jpg?v=3",
        width: 960,
        height: 600,
        alt: "ADBA Diseño — Estudio Creativo, Web, Impresión Konica y DTF CDMX",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ADBA Diseño CDMX | Web, Impresión Konica, DTF y Promos",
    description:
      "Diseño Gráfico, Páginas Web MX, Impresión Konica Minolta, DTF UV 3D, DTF Textil y Promocionales en CDMX.",
    images: ["/images/svc3d-web-1.jpg?v=3"],
  },
};

const ADBA_SAME_AS = [
  "https://www.facebook.com/adbadiseno",
  "https://www.instagram.com/arturdbh/",
  "https://www.tiktok.com/@arturodbh",
];

const ADBA_STRUCTURED_GRAPH_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.adbadiseno.com/#organization",
      name: "ADBA Diseño",
      alternateName: "ADBA ad",
      legalName: "Arte Digital Impresión Digital y Pre-prensa",
      description:
        "Estudio creativo y taller propio en Col. Obrera, CDMX especializado en Diseño Gráfico, Páginas Web en México, Impresión Digital Konica Minolta (33×48 hasta 33×120 cm), DTF UV 3D, DTF Textil HD, Artículos Promocionales y Soporte PC.",
      slogan: "Tu marca, tus productos y tu web en un solo lugar.",
      url: "https://www.adbadiseno.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://www.adbadiseno.com/images/adba-logo.png",
        width: 512,
        height: 198,
      },
      image: "https://www.adbadiseno.com/images/svc3d-web-1.jpg?v=3",
      email: "artur@adbadiseno.com",
      telephone: "+525583938608",
      foundingDate: "2018",
      areaServed: [
        { "@type": "City", name: "Ciudad de México" },
        { "@type": "Country", name: "México" },
      ],
      knowsAbout: [
        "Diseño Gráfico y Branding",
        "Desarrollo de Páginas Web en México",
        "Impresión Digital Konica Minolta",
        "DTF UV 3D",
        "DTF Textil HD",
        "Artículos Promocionales Personalizados",
        "Soporte Técnico PC",
      ],
      address: {
        "@type": "PostalAddress",
        streetAddress: "José T. Cuellar 79A Local H",
        addressLocality: "Cuauhtémoc",
        addressRegion: "Ciudad de México",
        postalCode: "06800",
        addressCountry: "MX",
      },
      sameAs: ADBA_SAME_AS,
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+525583938608",
          email: "artur@adbadiseno.com",
          contactType: "sales",
          areaServed: "MX",
          availableLanguage: ["Spanish"],
          hoursAvailable: {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "11:00",
            closes: "18:30",
          },
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.adbadiseno.com/#website",
      url: "https://www.adbadiseno.com/",
      name: "ADBA Diseño CDMX",
      description:
        "Diseño Gráfico, Páginas Web MX, Impresión Konica Minolta, DTF UV 3D, DTF Textil, Promocionales y Soporte PC en Col. Obrera, CDMX.",
      inLanguage: "es-MX",
      publisher: { "@id": "https://www.adbadiseno.com/#organization" },
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://www.adbadiseno.com/#localbusiness",
      name: "ADBA Diseño — Arte Digital Impresión Digital y Pre-prensa",
      description:
        "Taller propio en Col. Obrera, CDMX: Diseño Gráfico, Páginas Web en México desde $3,500 + IVA, Impresión Digital Konica Minolta (33×48 hasta 33×120 cm), DTF UV 3D, DTF Textil HD, Promocionales y Soporte PC. Entregas regulares en 24 horas hábiles.",
      url: "https://www.adbadiseno.com/",
      logo: "https://www.adbadiseno.com/images/adba-logo.png",
      image: "https://www.adbadiseno.com/images/svc3d-web-1.jpg?v=3",
      telephone: "+525583938608",
      email: "artur@adbadiseno.com",
      sameAs: ADBA_SAME_AS,
      priceRange: "$$",
      currenciesAccepted: "MXN",
      paymentAccepted: "Efectivo, Transferencia bancaria, Tarjeta de crédito y débito",
      openingHours: "Mo-Fr 11:00-18:30",
      hasMap: "https://maps.google.com/?q=19.414986,-99.141862",
      areaServed: [
        { "@type": "City", name: "Ciudad de México" },
        { "@type": "Country", name: "México" },
      ],
      parentOrganization: { "@id": "https://www.adbadiseno.com/#organization" },
      address: {
        "@type": "PostalAddress",
        streetAddress: "José T. Cuellar 79A Local H",
        addressLocality: "Cuauhtémoc",
        addressRegion: "Ciudad de México",
        postalCode: "06800",
        addressCountry: "MX",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 19.414986,
        longitude: -99.141862,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "11:00",
          closes: "18:30",
        },
      ],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+525583938608",
        email: "artur@adbadiseno.com",
        contactType: "customer service",
        areaServed: "MX",
        availableLanguage: ["Spanish"],
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Servicios de Diseño, Web, Impresión Konica Minolta y DTF",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Diseño Gráfico y Branding", url: "https://www.adbadiseno.com/estados/marca/" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Diseño y Desarrollo de Páginas Web en México", url: "https://www.adbadiseno.com/estados/web/" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Impresión Digital Konica Minolta 33×48 a 33×120 cm", url: "https://www.adbadiseno.com/estados/impresion/" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "DTF UV 3D Objetos Rígidos y Termos", url: "https://www.adbadiseno.com/estados/uv/" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "DTF Textil Estampado Ropa", url: "https://www.adbadiseno.com/estados/textil/" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Artículos Promocionales Personalizados", url: "https://www.adbadiseno.com/estados/promocionales/" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Reparación, Actualización SSD/RAM y Soporte PC", url: "https://www.adbadiseno.com/estados/soporte/" } },
        ],
      },
    },
    {
      "@type": "ItemList",
      "@id": "https://www.adbadiseno.com/#web-packages",
      name: "Paquetes de Páginas Web en México (MXN + IVA)",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "Service",
            name: "Página Web Inicial / Emprendedor",
            serviceType: "Diseño y Desarrollo de Páginas Web",
            description:
              "Landing page profesional en México ideal para emprendedores y negocios locales. Incluye diseño responsivo, botón directo a WhatsApp, Dominio .com, Hosting y SSL por el primer año ($3,500 MXN + IVA).",
            image: "https://www.adbadiseno.com/images/demo-cover-inicial.jpg",
            url: "https://www.adbadiseno.com/demos/inicial/",
            areaServed: { "@type": "Country", name: "México" },
            provider: { "@id": "https://www.adbadiseno.com/#organization" },
            offers: {
              "@type": "Offer",
              url: "https://www.adbadiseno.com/demos/inicial/",
              price: "3500",
              priceCurrency: "MXN",
              priceValidUntil: "2027-12-31",
              availability: "https://schema.org/InStock",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "Service",
            name: "Página Web WordPress Autoadministrable",
            serviceType: "Desarrollo Web en WordPress",
            description:
              "Sitio web administrable en WordPress para empresas y servicios en México. Permite actualizar textos, fotos y secciones fácilmente; incluye Dominio .com, Hosting y SSL el primer año ($5,500 MXN + IVA).",
            image: "https://www.adbadiseno.com/images/demo-cover-wordpress.jpg",
            url: "https://www.adbadiseno.com/demos/wordpress/",
            areaServed: { "@type": "Country", name: "México" },
            provider: { "@id": "https://www.adbadiseno.com/#organization" },
            offers: {
              "@type": "Offer",
              url: "https://www.adbadiseno.com/demos/wordpress/",
              price: "5500",
              priceCurrency: "MXN",
              priceValidUntil: "2027-12-31",
              availability: "https://schema.org/InStock",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@type": "Service",
            name: "Página Web Pyme Pro + Agente IA 24/7",
            serviceType: "Desarrollo Web Empresarial con Inteligencia Artificial",
            description:
              "Sitio web multi-página de alta gama con Agente de Inteligencia Artificial en chat en vivo, galería interactiva, botón a WhatsApp, Dominio .com, Hosting y SSL incluidos el primer año ($7,500 MXN + IVA).",
            image: "https://www.adbadiseno.com/images/demo-cover-pyme.jpg",
            url: "https://www.adbadiseno.com/demos/pyme_ia/",
            areaServed: { "@type": "Country", name: "México" },
            provider: { "@id": "https://www.adbadiseno.com/#organization" },
            offers: {
              "@type": "Offer",
              url: "https://www.adbadiseno.com/demos/pyme_ia/",
              price: "7500",
              priceCurrency: "MXN",
              priceValidUntil: "2027-12-31",
              availability: "https://schema.org/InStock",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 4,
          item: {
            "@type": "Service",
            name: "Tienda Virtual E-Commerce México",
            serviceType: "Desarrollo de Tiendas en Línea E-Commerce",
            description:
              "Tienda en línea completa con catálogo de hasta 40 productos, carrito de compras, pedidos a WhatsApp, cobros con tarjeta (Stripe/Mercado Pago) y panel de inventario. Incluye Dominio .com, Hosting y SSL 1er año ($10,500 MXN + IVA).",
            image: "https://www.adbadiseno.com/images/demo-cover-tienda.jpg",
            url: "https://www.adbadiseno.com/demos/tienda/",
            areaServed: { "@type": "Country", name: "México" },
            provider: { "@id": "https://www.adbadiseno.com/#organization" },
            offers: {
              "@type": "Offer",
              url: "https://www.adbadiseno.com/demos/tienda/",
              price: "10500",
              priceCurrency: "MXN",
              priceValidUntil: "2027-12-31",
              availability: "https://schema.org/InStock",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 5,
          item: {
            "@type": "Service",
            name: "Shopify / Sistemas Web a Medida",
            serviceType: "Desarrollo Shopify y Sistemas Web Personalizados",
            description:
              "Configuración profesional de tienda Shopify ($14,500 MXN + IVA) o desarrollo de sistemas web a medida con reservaciones, cotizadores dinámicos y módulos personalizados (desde $18,500 MXN + IVA).",
            image: "https://www.adbadiseno.com/images/demo-cover-medida.jpg",
            url: "https://www.adbadiseno.com/demos/medida/",
            areaServed: { "@type": "Country", name: "México" },
            provider: { "@id": "https://www.adbadiseno.com/#organization" },
            offers: {
              "@type": "Offer",
              url: "https://www.adbadiseno.com/demos/medida/",
              price: "14500",
              priceCurrency: "MXN",
              priceValidUntil: "2027-12-31",
              availability: "https://schema.org/InStock",
            },
          },
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.adbadiseno.com/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Cuánto tardan las entregas en ADBA Diseño?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Las entregas regulares de impresión digital Konica Minolta, DTF UV 3D, DTF Textil y promocionales son de 24 horas hábiles en Col. Obrera, CDMX. Las páginas web se entregan en 5 a 15 días hábiles según el paquete.",
          },
        },
        {
          "@type": "Question",
          name: "¿Los precios incluyen IVA y facturación?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Todos los precios publicados están en pesos mexicanos (MXN) y requieren agregar IVA (+ IVA) para facturación fiscal CFDI.",
          },
        },
        {
          "@type": "Question",
          name: "¿Qué incluye el primer año en los paquetes de Páginas Web?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Los paquetes 1 al 4 (Inicial, WordPress, Pyme Pro + IA y Tienda Virtual) incluyen Dominio .com, Hosting y Certificado SSL gratis el primer año.",
          },
        },
        {
          "@type": "Question",
          name: "¿Cuál es la diferencia entre DTF UV 3D y DTF Textil HD?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "DTF UV 3D se aplica en frío (pega y listo) con relieve brillante sobre superficies rígidas como termos, tazas, vidrio, acrílico y metal. DTF Textil HD es para telas como playeras negras o blancas, sudaderas y gorras con tacto suave y alta durabilidad.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark scroll-smooth">
      <head>
        <link rel="alternate" type="text/markdown" href="/index.md" title="Versión Markdown de ADBA Diseño" />
        <link rel="describedby" type="text/plain" href="/llms.txt" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Geist:wght@400;500;600;700;800;900&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ADBA_STRUCTURED_GRAPH_JSONLD),
          }}
        />
      </head>
      <body className="min-h-screen bg-[#0a1019] text-[#f4f8fd] antialiased selection:bg-[#f1f7ff] selection:text-[#0a1019]">
        <SiteContentProvider>
          <ExperienceProvider>
            <AnalyticsTracker />
            <WebMcpRegistry />
            {children}
            <MobileAppShell />
          </ExperienceProvider>
        </SiteContentProvider>
      </body>
    </html>
  );
}
