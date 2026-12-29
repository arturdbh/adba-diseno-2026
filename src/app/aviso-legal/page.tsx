import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ExperienceShell } from "@/components/ExperienceShell";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";

export const metadata: Metadata = {
  title: "Aviso Legal y Privacidad | ADBA Diseño CDMX",
  description:
    "Aviso legal, términos de cotización (+ IVA), propiedad intelectual y aviso de privacidad conforme a la LFPDPPP de ADBA Diseño (Col. Obrera, CDMX).",
  alternates: {
    canonical: "https://www.adbadiseno.com/aviso-legal/",
  },
};

export default function AvisoLegalPage() {
  return (
    <ExperienceShell>
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <ParallaxCard distance={14}>
        <article className="apple-glass rounded-3xl p-7 sm:p-12">
          <p className="font-mono-tech inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#c864ff]">
            <ShieldCheck className="h-4 w-4 text-[#b026ff]" />
            Marco Legal y Privacidad
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Aviso Legal y Aviso de Privacidad
          </h1>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#a9a2aa]">
            <section>
              <h2 className="font-display text-lg font-bold text-white">
                1. Identidad del Responsable
              </h2>
              <p className="mt-2">
                <strong className="text-white">
                  ADBA Diseño (Arte Digital Impresión Digital y Pre-prensa)
                </strong>
                , con domicilio en José T. Cuellar 79A Local H, Col. Obrera, Alcaldía Cuauhtémoc,
                C.P. 06800, Ciudad de México, México, correo electrónico{" "}
                <a href="mailto:artur@adbadiseno.com" className="text-[#c864ff] hover:underline">
                  artur@adbadiseno.com
                </a>{" "}
                y teléfono/WhatsApp <strong className="text-white">+52 55 8393 8608</strong>, es
                responsable del sitio web <strong className="text-white">www.adbadiseno.com</strong>{" "}
                y del tratamiento de los datos personales que los clientes proporcionen de manera
                voluntaria.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-white">
                2. Aviso de Privacidad (LFPDPPP · México)
              </h2>
              <p className="mt-2">
                Los datos de contacto, archivos de diseño y datos fiscales compartidos por WhatsApp,
                correo electrónico o en taller se utilizan exclusivamente para elaborar cotizaciones,
                producir y entregar pedidos, brindar soporte técnico y emitir comprobantes fiscales
                (CFDI). No vendemos, rentamos ni cedemos tus datos personales a terceros. Puedes
                ejercer tus derechos ARCO (Acceso, Rectificación, Cancelación y Oposición)
                escribiendo a{" "}
                <a href="mailto:artur@adbadiseno.com" className="text-[#c864ff] hover:underline">
                  artur@adbadiseno.com
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-white">
                3. Precios, Cotizaciones y Facturación
              </h2>
              <p className="mt-2">
                Todos los precios publicados en este sitio están expresados en pesos mexicanos (MXN)
                y <strong className="text-white">son más IVA (+ IVA)</strong> en caso de requerir
                factura fiscal. En los paquetes de Páginas Web (paquetes 1 al 4), el dominio{" "}
                <code>.com</code>, hosting y certificado SSL están incluidos durante el primer año;
                la renovación a partir del segundo año se cotiza por separado.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-white">
                4. Analítica y Cookies
              </h2>
              <p className="mt-2">
                Nuestra telemetría propia mide únicamente métricas agregadas de navegación (páginas
                visitadas, origen general de tráfico y clics en botones de contacto) sin almacenar
                datos personales ni cookies de rastreo publicitario.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-white">
                5. Propiedad Intelectual
              </h2>
              <p className="mt-2">
                El diseño del sitio, textos, gráficos 3D, demos interactivos y marcas de ADBA Diseño
                son propiedad de ADBA Diseño. Diseñado por: ADBA Diseño 2027. Todos los derechos
                reservados.
              </p>
            </section>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 border-t border-white/10 pt-6 text-xs text-[#a9a2aa]">
            <Link href="/" className="text-[#c864ff] hover:underline">
              ← Volver al inicio
            </Link>
            <Link href="/acerca/" className="hover:text-white hover:underline">
              Acerca de ADBA Diseño
            </Link>
            <Link href="/contacto/" className="hover:text-white hover:underline">
              Contacto
            </Link>
          </div>
        </article>
        </ParallaxCard>
      </main>
    </ExperienceShell>
  );
}
