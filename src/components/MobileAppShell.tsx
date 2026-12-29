"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Download, Globe, Home, LayoutGrid, MessageCircle, Share, X } from "lucide-react";
import { trackAdbaEvent } from "@/lib/analytics-client";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const INSTALL_DISMISS_KEY = "adba_pwa_install_dismissed_v1";

export function MobileAppShell() {
  const pathname = usePathname() || "/";
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosInstallable, setIsIosInstallable] = useState(false);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Hide app shell on /admin so admin workspace keeps full viewport
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register Service Worker cleanly for installable PWA support
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1";
    } catch {
      dismissed = false;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!dismissed) setShowInstallBanner(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    // Detect iOS Safari (no native beforeinstallprompt) to offer 1-tap guide
    const ua = window.navigator.userAgent || "";
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
    if (isIos && isSafari && !dismissed) {
      setIsIosInstallable(true);
      const t = window.setTimeout(() => setShowInstallBanner(true), 4500);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  if (isAdmin) return null;

  const dismissInstall = () => {
    setShowInstallBanner(false);
    setShowIosGuide(false);
    try {
      window.localStorage.setItem(INSTALL_DISMISS_KEY, "1");
    } catch {
      // ignore storage quota errors
    }
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        trackAdbaEvent("promo_click", `pwa_install_${choice.outcome}`);
        setDeferredPrompt(null);
        setShowInstallBanner(false);
      } catch {
        setShowInstallBanner(false);
      }
      return;
    }
    if (isIosInstallable) {
      setShowIosGuide((v) => !v);
    }
  };

  const handleOpenAssistant = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("adba:toggle-assistant"));
    }
  };

  const isHome = pathname === "/";
  const isWeb = pathname.startsWith("/estados/web") || pathname.startsWith("/demos");
  const isService = pathname.startsWith("/estados/") && !isWeb;

  return (
    <>
      {/* Sleek Dismissible "Instalar App ADBA" Banner (Mobile + Desktop when installable) */}
      {showInstallBanner && (deferredPrompt || isIosInstallable) ? (
        <div className="fixed bottom-[82px] left-3 right-3 z-[62] mx-auto max-w-md md:bottom-6 md:left-6 md:right-auto md:mx-0">
          <div className="relative flex items-center justify-between gap-3 rounded-2xl border border-[#b026ff]/45 bg-[#0d0b14]/95 px-3.5 py-2.5 shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_24px_-8px_rgba(176,38,255,0.55)] backdrop-blur-xl">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/icons/icon-192.png"
                alt="App ADBA Diseño"
                width={38}
                height={38}
                className="h-9 w-9 shrink-0 rounded-xl border border-white/15 object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">Instalar App ADBA</p>
                <p className="truncate text-[11px] text-[#a9a2aa]">
                  Cotiza y abre más rápido desde tu inicio
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#b026ff] to-[#00e5ff] px-3.5 py-1.5 text-[11px] font-bold text-[#05040a] transition hover:brightness-110"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Instalar</span>
              </button>
              <button
                type="button"
                onClick={dismissInstall}
                aria-label="Cerrar aviso de instalación"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#a9a2aa] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {showIosGuide ? (
            <div className="mt-2 rounded-2xl border border-[#00e5ff]/35 bg-[#0d0b14]/98 p-3 text-xs text-[#f3eff2] shadow-2xl backdrop-blur-xl">
              <p className="flex items-center gap-1.5 font-semibold text-[#00e5ff]">
                <Share className="h-3.5 w-3.5" />
                Instalar en iPhone / iPad:
              </p>
              <p className="mt-1 leading-relaxed text-[#c8c2d6]">
                Toca el botón <strong>Compartir</strong> en Safari y elige{" "}
                <strong>&ldquo;Agregar a inicio&rdquo;</strong> para abrir ADBA como aplicación.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Native-Style Mobile Bottom App Tab Bar (md:hidden) */}
      <nav
        aria-label="Navegación principal tipo aplicación"
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/12 bg-[#08060f]/92 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_36px_rgba(0,0,0,0.85)] backdrop-blur-2xl md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
              isHome ? "text-[#c864ff]" : "text-[#a9a2aa] active:scale-95"
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Inicio</span>
          </Link>

          <Link
            href="/#servicios-directos"
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
              isService ? "text-[#c864ff]" : "text-[#a9a2aa] active:scale-95"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Servicios</span>
          </Link>

          <Link
            href="/estados/web/"
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
              isWeb ? "text-[#00e5ff]" : "text-[#a9a2aa] active:scale-95"
            }`}
          >
            <Globe className="h-4 w-4" />
            <span>Web MX</span>
          </Link>

          <button
            type="button"
            onClick={handleOpenAssistant}
            className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium text-[#f3eff2] transition active:scale-95"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#b026ff]/20 text-[#c864ff] ring-1 ring-[#b026ff]/45">
              <Compass className="h-3.5 w-3.5" />
            </span>
            <span>Asesor</span>
          </button>

          <a
            href="https://wa.me/525583938608?text=Hola%20ADBA%20ad%2C%20te%20escribo%20desde%20la%20app%20de%20adbadiseno.com%20para%20cotizar."
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAdbaEvent("whatsapp_click", "mobile_app_bar")}
            className="flex flex-col items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-[#25d366]/22 to-[#25d366]/10 py-1.5 text-[10px] font-semibold text-[#5cf094] ring-1 ring-[#25d366]/35 transition active:scale-95"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      </nav>
    </>
  );
}
