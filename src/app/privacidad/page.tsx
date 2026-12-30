import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ExperienceShell } from "@/components/ExperienceShell";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";

export const metadata: Metadata = {
  title: "Política de Privacidad | ADBA Diseño CDMX",
  description:
    "Aviso y Política de Privacidad conforme a la LFPDPPP de ADBA Diseño (Arte Digital Impresión Digital y Pre-prensa, Col. Obrera, CDMX).",
  alternates: {
    canonical: "https://www.adbadiseno.com/privacidad/",
  },
};

export default function PrivacidadPage() {
  return (
    <ExperienceShell>
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <ParallaxCard distance={14}>
        <article className="apple-glass rounded-3xl p-7 sm:p-12">
          <p className="font-mono-tech inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#7dd3fc]">
            <ShieldCheck className="h-4 w-4 text-[#38bdf8]" />
            LFPDPPP · México
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Política de Privacidad
          </h1>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#9aa9bc]">
            <section>
              <h2 className="font-display text-lg font-bold text-white">
                1. Responsable de tus datos
              </h2>
              <p className="mt-2">
                <strong className="text-white">
                  ADBA Diseño (Arte Digital Impresión Digital y Pre-prensa)
                </strong>
                , ubicado en José T. Cuellar 79A Local H, Col. Obrera, Alcaldía Cuauhtémoc, C.P.
                06800, Ciudad de México, México, con horario de atención de{" "}
                <strong className="text-white">Lunes a Viernes de 11:00 am a 6:30 pm</strong>, es
                responsable de la protección de los datos personales que compartas voluntariamente.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-white">
                2. Finalidad del tratamiento
              </h2>
              <p className="mt-2">
                La información de contacto, archivos de diseño y datos de facturación compartidos
                por WhatsApp (+52 55 8393 8608), correo electrónico (
                <a href="mailto:artur@adbadiseno.com" className="text-[#7dd3fc] hover:underline">
                  artur@adbadiseno.com
                </a>
                ) o en mostrador se utiliza únicamente para cotizar, producir y entregar pedidos,
                brindar soporte técnico y emitir comprobantes fiscales (CFDI). Nunca vendemos ni
                compartimos tu información con terceros para fines comerciales.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-white">
                3. Telemetría sin cookies invasivas
              </h2>
              <p className="mt-2">
                Nuestra medición interna registra únicamente estadísticas agregadas y anónimas
                (páginas vistas, origen general de visitas y clics de contacto) sin almacenar
                direcciones IP ni cookies publicitarias.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-white">
                4. Derechos ARCO
              </h2>
              <p className="mt-2">
                Puedes solicitar en cualquier momento el acceso, rectificación, cancelación u
                oposición (ARCO) de tus datos escribiendo a{" "}
                <a href="mailto:artur@adbadiseno.com" className="text-[#7dd3fc] hover:underline">
                  artur@adbadiseno.com
                </a>
                .
              </p>
            </section>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 border-t border-white/10 pt-6 text-xs text-[#9aa9bc]">
            <Link href="/" className="text-[#7dd3fc] hover:underline">
              ← Volver al inicio
            </Link>
            <Link href="/acerca/" className="hover:text-white hover:underline">
              Acerca de
            </Link>
            <Link href="/contacto/" className="hover:text-white hover:underline">
              Contacto
            </Link>
            <Link href="/aviso-legal/" className="hover:text-white hover:underline">
              Aviso legal
            </Link>
          </div>
        </article>
        </ParallaxCard>
      </main>
    </ExperienceShell>
  );
}
