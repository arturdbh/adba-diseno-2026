import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoInicialDental } from "@/components/demos/DemoInicialDental";
import { DemoMedidaReservaPro } from "@/components/demos/DemoMedidaReservaPro";
import { DemoPymeCafeIa } from "@/components/demos/DemoPymeCafeIa";
import { DemoTiendaKova } from "@/components/demos/DemoTiendaKova";
import { DemoWordpressArq } from "@/components/demos/DemoWordpressArq";

const DEMO_META: Record<string, { title: string; description: string }> = {
  inicial: {
    title: "Demo Paquete Inicial ($2,500) · Clínica Dental Sonrisa | ADBA Diseño",
    description:
      "Sitio web interactivo de demostración del Paquete Inicial / Emprendedor creado por ADBA Diseño.",
  },
  wordpress: {
    title: "Demo WordPress CMS ($3,800) · Noma Arquitectura | ADBA Diseño",
    description:
      "Sitio web interactivo autoadministrable de demostración creado por ADBA Diseño.",
  },
  pyme_ia: {
    title: "Demo Pyme Pro + IA ($4,500) · Café Aurora | ADBA Diseño",
    description:
      "Sitio web multi-sección con Agente de Inteligencia Artificial en vivo creado por ADBA Diseño.",
  },
  tienda: {
    title: "Demo Tienda Virtual ($6,800) · Kova Streetwear MX | ADBA Diseño",
    description:
      "Tienda en línea funcional con carrito de compras y cupón de descuento creada por ADBA Diseño.",
  },
  medida: {
    title: "Demo Sistema a Medida ($11,500+) · ReservaPro Spa | ADBA Diseño",
    description:
      "Sistema interactivo de reservaciones y cotización dinámica creado por ADBA Diseño.",
  },
};

export function generateStaticParams() {
  return Object.keys(DEMO_META).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = DEMO_META[slug];
  if (!meta) return { title: "Demo Web | ADBA Diseño" };
  return {
    title: meta.title,
    description: meta.description,
    robots: { index: false, follow: false },
  };
}

export default async function WebDemoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  switch (slug) {
    case "inicial":
      return <DemoInicialDental />;
    case "wordpress":
      return <DemoWordpressArq />;
    case "pyme_ia":
      return <DemoPymeCafeIa />;
    case "tienda":
      return <DemoTiendaKova />;
    case "medida":
      return <DemoMedidaReservaPro />;
    default:
      notFound();
  }
}
