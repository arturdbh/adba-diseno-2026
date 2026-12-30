import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { ExperienceShell } from "@/components/ExperienceShell";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";

export const metadata: Metadata = {
  title: "Acerca de ADBA Diseño | Taller en Col. Obrera, CDMX",
  description:
    "ADBA Diseño en Col. Obrera, CDMX: taller propio de Diseño Gráfico, Páginas Web MX, Impresión Konica Minolta, DTF UV 3D, DTF Textil y Soporte PC.",
  alternates: {
    canonical: "https://www.adbadiseno.com/about/",
  },
  robots: {
    index: false,
    follow: true,
  },
};

const PILLARS = [
  {
    title: "Taller propio sin intermediarios",
    desc: "Producimos directamente en Col. Obrera, CDMX con prensa digital Konica Minolta (hasta 33×120 cm), DTF UV 3D, DTF Textil HD y desarrollo web in-house.",
  },
  {
    title: "Entregas regulares en 24 horas hábiles",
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
        <div className="apple-glass rounded-3xl p-7 sm:p-12">
          <p className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/40 bg-[#38bdf8]/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#bae6fd]">
            <Sparkles className="h-3.5 w-3.5 text-[#00e5ff]" />
            Acerca de ADBA Diseño
          </p>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Tu marca, tus productos y tu web en un solo taller en CDMX.
          </h1>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#9aa9bc] sm:text-base">
            En <strong className="text-white">ADBA Diseño</strong> (<em>Arte Digital Impresión
            Digital y Pre-prensa</em>) ayudamos a negocios, emprendedores y empresas en México a
            proyectar una imagen profesional sin tener que coordinar 5 proveedores distintos.
            Combinamos diseño estratégico, tecnología web moderna y producción física de alta
            precisión desde nuestra sede en la Colonia Obrera.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {PILLARS.map((item, idx) => (
              <ParallaxCard key={item.title} distance={idx % 2 === 0 ? 14 : -12} className="h-full">
              <div
                className="apple-glass h-full rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#9aa9bc]">{item.desc}</p>
              </div>
              </ParallaxCard>
            ))}
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-xl sm:grid-cols-3">
            <div className="flex items-start gap-2.5 text-xs">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7dd3fc]" />
              <div>
                <p className="font-bold text-white">Ubicación</p>
                <p className="mt-0.5 text-[#9aa9bc]">
                  José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, 06800, CDMX
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00e5ff]" />
              <div>
                <p className="font-bold text-white">Horario de taller</p>
                <p className="mt-0.5 text-[#9aa9bc]">Lunes a Viernes · 11:00 am a 6:30 pm</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#ff6700]" />
              <div>
                <p className="font-bold text-white">Transparencia</p>
                <p className="mt-0.5 text-[#9aa9bc]">
                  Precios claros en MXN (+ IVA), facturación y atención directa por WhatsApp.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/contacto/"
              className="inline-flex items-center gap-2 rounded-full bg-[#f1f7ff] px-6 py-3 text-xs font-bold text-[#0a1019] transition hover:bg-white"
            >
              <span>Ir a Contacto y Ubicación</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/estados/web/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#162233] px-5 py-3 text-xs font-semibold text-white transition hover:border-[#38bdf8]"
            >
              <span>Explorar Paquetes Web MX</span>
            </Link>
            <Link
              href="/aviso-legal/"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-3 text-xs font-medium text-[#9aa9bc] transition hover:text-white"
            >
              <span>Aviso legal y privacidad</span>
            </Link>
          </div>
        </div>
      </main>
    </ExperienceShell>
  );
}
