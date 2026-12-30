"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Download, Globe, Home, LayoutGrid, MessageCircle, Share } from "lucide-react";
import { trackAdbaEvent } from "@/lib/analytics-client";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

/**
 * Compact, non-intrusive PWA Install pill meant to be embedded cleanly
 * inside the footer (zero aggressive floating pop-ups).
 */
export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosInstallable, setIsIosInstallable] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    const ua = window.navigator.userAgent || "";
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
    if (isIos && isSafari) {
      setIsIosInstallable(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  if (!deferredPrompt && !isIosInstallable) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        trackAdbaEvent("promo_click", `pwa_install_${choice.outcome}`);
        setDeferredPrompt(null);
      } catch {
        setDeferredPrompt(null);
      }
      return;
    }
    if (isIosInstallable) {
      setShowIosTip((v) => !v);
    }
  };

  return (
    <div className="relative inline-flex">
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#00e5ff]/35 bg-[#111a27] px-3.5 py-2 text-xs font-medium text-[#f4f8fd] transition hover:border-[#00e5ff] hover:bg-[#162233]"
      >
        <Download className="h-3.5 w-3.5 text-[#00e5ff]" />
        <span>Instalar App</span>
      </button>

      {showIosTip ? (
        <div className="absolute bottom-full right-0 z-50 mb-2 w-60 rounded-2xl border border-[#00e5ff]/35 bg-[#111a27]/98 p-3 text-left text-[11px] leading-relaxed text-[#d4cee0] shadow-2xl backdrop-blur-xl">
          <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#00e5ff]">
            <Share className="h-3 w-3" />
            Instalar en iPhone:
          </p>
          Toca <strong>Compartir</strong> en Safari y elige{" "}
          <strong>&ldquo;Agregar a inicio&rdquo;</strong>.
        </div>
      ) : null}
    </div>
  );
}

export function MobileAppShell() {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
  }, []);

  if (isAdmin) return null;

  const handleOpenAssistant = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("adba:toggle-assistant"));
    }
  };

  const isHome = pathname === "/";
  const isWeb = pathname.startsWith("/estados/web") || pathname.startsWith("/demos");
  const isService = pathname.startsWith("/estados/") && !isWeb;

  return (
    <nav
      aria-label="Navegación principal tipo aplicación"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/12 bg-[#08060f]/92 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_36px_rgba(0,0,0,0.85)] backdrop-blur-2xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
            isHome ? "text-[#7dd3fc]" : "text-[#9aa9bc] active:scale-95"
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Inicio</span>
        </Link>

        <Link
          href="/#servicios-directos"
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
            isService ? "text-[#7dd3fc]" : "text-[#9aa9bc] active:scale-95"
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>Servicios</span>
        </Link>

        <Link
          href="/estados/web/"
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition ${
            isWeb ? "text-[#00e5ff]" : "text-[#9aa9bc] active:scale-95"
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>Web MX</span>
        </Link>

        <button
          type="button"
          onClick={handleOpenAssistant}
          className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium text-[#f4f8fd] transition active:scale-95"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#38bdf8]/20 text-[#7dd3fc] ring-1 ring-[#38bdf8]/45">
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
  );
}
