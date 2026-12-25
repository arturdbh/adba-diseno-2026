import type { Metadata } from "next";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { ExperienceProvider } from "@/context/ExperienceProvider";
import { SiteContentProvider } from "@/context/SiteContentProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.adbadiseno.com"),
  title: "ADBA Diseño CDMX | Web, Impresión Konica, DTF y Promos",
  description:
    "Estudio en Col. Obrera, CDMX: Diseño Gráfico, Páginas Web, Impresión Konica Minolta 33–120 cm, DTF UV 3D, DTF Textil, Promocionales y Soporte PC.",
  alternates: {
    canonical: "https://www.adbadiseno.com/",
  },
  icons: {
    icon: "/images/adba-logo.png",
    shortcut: "/images/adba-logo.png",
    apple: "/images/adba-logo.png",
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

const ADBA_LOCAL_BUSINESS_JSONLD = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "ADBA ad - Arte Digital Impresión Digital y Pre-prensa",
  url: "https://www.adbadiseno.com",
  telephone: "+525583938608",
  email: "artur@adbadiseno.com",
  sameAs: [
    "https://www.facebook.com/adbadiseno",
    "https://www.instagram.com/arturdbh/",
    "https://www.tiktok.com/@arturodbh",
  ],
  priceRange: "$$",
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
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    opens: "09:00",
    closes: "19:00",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Servicios Publicitarios e Impresión",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Diseño y Desarrollo de Páginas Web en México" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "DTF UV Objetos Rígidos y Termos" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "DTF Textil Estampado Ropa" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Artículos Promocionales Personalizados" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Diseño Gráfico y Branding" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Reparación, Actualización e Instalación de Programas PC" } },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark scroll-smooth">
      <head>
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
            __html: JSON.stringify(ADBA_LOCAL_BUSINESS_JSONLD),
          }}
        />
      </head>
      <body className="min-h-screen bg-[#000000] text-[#f3eff2] antialiased selection:bg-[#b026ff] selection:text-white">
        <SiteContentProvider>
          <ExperienceProvider>
            <AnalyticsTracker />
            {children}
          </ExperienceProvider>
        </SiteContentProvider>
      </body>
    </html>
  );
}
