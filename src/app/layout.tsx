import type { Metadata } from "next";
import { ExperienceProvider } from "@/context/ExperienceProvider";
import { SiteContentProvider } from "@/context/SiteContentProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.adbadiseno.com"),
  title:
    "ADBA ad | Diseño, Impresión Konica Minolta, DTF UV, DTF Textil, Promos, Soporte PC & Páginas Web CDMX",
  description:
    "ADBA ad - Estudio Creativo en Col. Obrera, CDMX. Diseño Gráfico, Impresión Digital Konica Minolta 33 a 120 cm, DTF UV, DTF Textil, Artículos Promocionales, Soporte PC y Páginas Web. WhatsApp 5583938608.",
  icons: {
    icon: "/images/adba-logo.png",
    shortcut: "/images/adba-logo.png",
    apple: "/images/adba-logo.png",
  },
  keywords: [
    "paginas web mexico",
    "dtf",
    "dtf uv",
    "dtf textil",
    "diseno grafico",
    "imprenta cdmx",
    "articulos promocionales",
    "termos personalizados",
    "soporte pc",
    "maquila dtf",
    "programas de diseno",
    "publicidad cdmx",
  ],
  openGraph: {
    title: "ADBA ad - DTF UV, DTF Textil, Promocionales, Diseño & Páginas Web CDMX",
    description:
      "DTF UV en termos y rígidos, DTF Textil en ropa, Artículos Promocionales, Diseño Gráfico, Páginas Web en México y Soporte PC en Col. Obrera, CDMX. WhatsApp 5583938608.",
    type: "website",
  },
};

const ADBA_LOCAL_BUSINESS_JSONLD = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "ADBA ad - Arte Digital Impresión Digital y Pre-prensa",
  telephone: "+525583938608",
  email: "arturdbh@gmail.com",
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ADBA_LOCAL_BUSINESS_JSONLD),
          }}
        />
      </head>
      <body className="min-h-screen bg-black text-[#f5f5f7] antialiased selection:bg-[#e11d74]/30 selection:text-white">
        <SiteContentProvider>
          <ExperienceProvider>{children}</ExperienceProvider>
        </SiteContentProvider>
      </body>
    </html>
  );
}
