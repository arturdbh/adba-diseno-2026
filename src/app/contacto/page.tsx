import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ExperienceShell } from "@/components/ExperienceShell";
import { ParallaxCard } from "@/components/editorial/ParallaxCard";

export const metadata: Metadata = {
  title: "Contacto | ADBA Diseño CDMX · WhatsApp 55 8393 8608",
  description:
    "Contáctanos por WhatsApp (55 8393 8608), correo artur@adbadiseno.com o visítanos en José T. Cuellar 79A Local H, Col. Obrera, CDMX. Lun a Vie 11:00 am – 6:30 pm.",
  alternates: {
    canonical: "https://www.adbadiseno.com/contacto/",
  },
};

export default function ContactoPage() {
  return (
    <ExperienceShell>
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <ParallaxCard distance={14}>
        <div className="apple-glass rounded-3xl p-7 sm:p-12">
          <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#c864ff]">
            Contacto Directo · Col. Obrera, CDMX
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Cotiza tu proyecto hoy mismo
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#a9a2aa] sm:text-base">
            Atención directa sin bots eternos: escríbenos por WhatsApp, llámanos o pásate directo
            por nuestro taller en Ciudad de México.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ParallaxCard distance={12}>
            <a
              href="https://www.adbadiseno.com/w/"
              target="_blank"
              rel="noopener noreferrer"
              className="apple-glass block h-full rounded-2xl border-[#b026ff]/40 p-5 transition hover:border-[#b026ff]"
            >
              <MessageCircle className="h-5 w-5 text-[#c864ff]" />
              <p className="mt-3 text-sm font-bold text-white">WhatsApp Directo</p>
              <p className="mt-1 font-mono-tech text-xs text-[#d896ff]">55 8393 8608</p>
            </a>
            </ParallaxCard>

            <ParallaxCard distance={-10}>
            <a
              href="tel:+525583938608"
              className="apple-glass block h-full rounded-2xl p-5 transition hover:border-[#b026ff]"
            >
              <Phone className="h-5 w-5 text-[#c864ff]" />
              <p className="mt-3 text-sm font-bold text-white">Teléfono</p>
              <p className="mt-1 font-mono-tech text-xs text-[#a9a2aa]">+52 55 8393 8608</p>
            </a>
            </ParallaxCard>

            <ParallaxCard distance={12}>
            <a
              href="mailto:artur@adbadiseno.com"
              className="apple-glass block h-full rounded-2xl p-5 transition hover:border-[#b026ff]"
            >
              <Mail className="h-5 w-5 text-[#c864ff]" />
              <p className="mt-3 text-sm font-bold text-white">Correo Oficial</p>
              <p className="mt-1 font-mono-tech text-xs text-[#a9a2aa]">artur@adbadiseno.com</p>
            </a>
            </ParallaxCard>

            <ParallaxCard distance={-10}>
            <div className="apple-glass h-full rounded-2xl p-5">
              <Clock className="h-5 w-5 text-[#c864ff]" />
              <p className="mt-3 text-sm font-bold text-white">Horario</p>
              <p className="mt-1 text-xs text-[#a9a2aa]">Lun a Vie · 11:00 am a 6:30 pm</p>
            </div>
            </ParallaxCard>
          </div>

          {/* Declarative WebMCP Quote Form (opens WhatsApp prefilled) */}
          <ParallaxCard distance={10}>
          <form
            action="https://www.adbadiseno.com/w/"
            method="GET"
            className="apple-glass mt-8 rounded-2xl p-6"
            {...({
              toolname: "quote_adba_project",
              tooldescription:
                "Envía una solicitud rápida de cotización por WhatsApp a ADBA Diseño especificando el servicio o proyecto deseado.",
            } as Record<string, string>)}
          >
            <h2 className="font-display text-lg font-bold text-white">
              Cotizador rápido directo a WhatsApp
            </h2>
            <p className="mt-1 text-xs text-[#a9a2aa]">
              Cuéntanos qué necesitas (medidas, cantidad o paquete web) y abre el chat listo para
              cotizar.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="adba-quote-text" className="sr-only">
                Describe tu proyecto a cotizar
              </label>
              <input
                id="adba-quote-text"
                name="text"
                type="text"
                required
                placeholder="Ej. Quiero cotizar 2 metros de DTF Textil o Paquete Web Pyme Pro..."
                className="flex-1 rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-xs text-white placeholder:text-white/35 focus:border-[#b026ff] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#b026ff] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#bf40ff]"
              >
                <span>Enviar por WhatsApp</span>
              </button>
            </div>
          </form>
          </ParallaxCard>

          {/* Address + Dark Map */}
          <ParallaxCard distance={12}>
          <div className="apple-glass mt-8 rounded-2xl p-4">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#f3eff2]">
              <MapPin className="h-4 w-4 text-[#c864ff]" />
              José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, C.P. 06800, Ciudad de México
            </p>
            <div className="relative h-[300px] w-full overflow-hidden rounded-xl">
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  filter:
                    "invert(92%) hue-rotate(180deg) brightness(94%) contrast(92%) saturate(85%)",
                }}
              >
                <iframe
                  title="Mapa de ADBA Diseño Col. Obrera CDMX"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3762.9402728005994!2d-99.14186252611522!3d19.414986441245766!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85d1fedc7308c605%3A0x110c50c43fb7f163!2sArte%20Digital%20Impresi%C3%B3n%20Digital%20y%20Pre-prensa!5e0!3m2!1ses!2smx!4v1787556134761!5m2!1ses!2smx"
                  width="100%"
                  height="100%"
                  style={{ border: 0, display: "block", width: "100%", height: "100%" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </div>
          </ParallaxCard>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#a9a2aa]">
            <Link href="/acerca/" className="hover:text-white hover:underline">
              Acerca de ADBA Diseño
            </Link>
            <span>·</span>
            <Link href="/aviso-legal/" className="hover:text-white hover:underline">
              Aviso legal y privacidad
            </Link>
            <span>·</span>
            <a
              href="https://www.facebook.com/adbadiseno"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#c864ff]"
            >
              Facebook
            </a>
            <span>·</span>
            <a
              href="https://www.instagram.com/arturdbh/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#c864ff]"
            >
              Instagram
            </a>
            <span>·</span>
            <a
              href="https://www.tiktok.com/@arturodbh"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#c864ff]"
            >
              TikTok
            </a>
          </div>
        </div>
        </ParallaxCard>
      </main>
    </ExperienceShell>
  );
}
