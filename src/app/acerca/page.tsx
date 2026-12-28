import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { ExperienceShell } from "@/components/ExperienceShell";

export const metadata: Metadata = {
  title: "Acerca de ADBA Diseño | Taller Creativo e Impresión en Col. Obrera, CDMX",
  description:
    "Conoce ADBA Diseño (Arte Digital Impresión Digital y Pre-prensa): taller propio en Col. Obrera, CDMX con Diseño Gráfico, Páginas Web MX, Konica Minolta, DTF UV 3D, DTF Textil, Promocionales y Soporte PC.",
  alternates: {
    canonical: "https://www.adbadiseno.com/acerca/",
  },
};

const PILLARS = [
  {
    title: "Taller propio sin intermediarios",
    desc: "Producimos directamente en Col. Obrera, CDMX con prensa digital Konica Minolta (hasta 33×120 cm), DTF UV 3D, DTF Textil HD y desarrollo web in-house.",
  },
  {
    title: "Entregas regulares en 24–48 h",
    desc: "Sin filas ni esperas de placas de offset: imprimimos desde 1 prueba hasta tirajes completos con control de color y calidad profesional.",
  },
  {
    title: "7 áreas resueltas bajo un mismo techo",
    desc: "Tu logotipo, tu página web con demos reales, tus tarjetas, termos en DTF UV, playeras en DTF Textil y hasta tu PC trabajando rápido.",
  },
  {
    title: "Cobertura CDMX y envíos a todo México",
    desc: "Recoge directo en José T. Cuellar 79A Local H o recibe tu pedido por paquetería en cualquier estado de la República.",
  },
];

export default function AcercaPage() {
  return (
    <ExperienceShell>
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/10 bg-[#0d0b14]/95 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-12">
          <p className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#b026ff]/40 bg-[#b026ff]/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d896ff]">
            <Sparkles className="h-3.5 w-3.5 text-[#00e5ff]" />
            Acerca de ADBA Diseño
          </p>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Tu marca, tus productos y tu web en un solo taller en CDMX.
          </h1>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#a9a2aa] sm:text-base">
            En <strong className="text-white">ADBA Diseño</strong> (<em>Arte Digital Impresión
            Digital y Pre-prensa</em>) ayudamos a negocios, emprendedores y empresas en México a
            proyectar una imagen profesional sin tener que coordinar 5 proveedores distintos.
            Combinamos diseño estratégico, tecnología web moderna y producción física de alta
            precisión desde nuestra sede en la Colonia Obrera.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {PILLARS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-[#000000]/75 p-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00e5ff]" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#a9a2aa]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl border border-white/10 bg-[#000000]/80 p-5 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 text-xs">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c864ff]" />
              <div>
                <p className="font-bold text-white">Ubicación</p>
                <p className="mt-0.5 text-[#a9a2aa]">
                  José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, 06800, CDMX
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00e5ff]" />
              <div>
                <p className="font-bold text-white">Horario de taller</p>
                <p className="mt-0.5 text-[#a9a2aa]">Lunes a Viernes · 11:00 am a 6:30 pm</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#ff6700]" />
              <div>
                <p className="font-bold text-white">Transparencia</p>
                <p className="mt-0.5 text-[#a9a2aa]">
                  Precios claros en MXN (+ IVA), facturación y atención directa por WhatsApp.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/contacto/"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b026ff] via-[#00e5ff] to-[#ff6700] px-6 py-3 text-xs font-bold text-[#08060e] transition hover:opacity-90"
            >
              <span>Ir a Contacto y Ubicación</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/estados/web/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141020] px-5 py-3 text-xs font-semibold text-white transition hover:border-[#b026ff]"
            >
              <span>Explorar Paquetes Web MX</span>
            </Link>
            <Link
              href="/aviso-legal/"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-3 text-xs font-medium text-[#a9a2aa] transition hover:text-white"
            >
              <span>Aviso legal y privacidad</span>
            </Link>
          </div>
        </div>
      </main>
    </ExperienceShell>
  );
}
