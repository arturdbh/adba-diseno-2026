"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isSelfExcluded, trackAdbaEvent } from "@/lib/analytics-client";

interface PublicAnalyticsConfig {
  enabled?: boolean;
  ga4Id?: string;
  metaPixelId?: string;
}

function injectGa4(ga4Id: string) {
  if (!/^G-[A-Z0-9]{6,16}$/.test(ga4Id)) return;
  if (document.getElementById("adba-ga4-script")) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", ga4Id, { send_page_view: false });

  const s = document.createElement("script");
  s.id = "adba-ga4-script";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
  document.head.appendChild(s);
}

function injectMetaPixel(pixelId: string) {
  if (!/^\d{8,20}$/.test(pixelId)) return;
  if (document.getElementById("adba-meta-pixel-script")) return;

  const fbqFn = function (...args: unknown[]) {
    const q = (fbqFn as unknown as { queue?: unknown[]; callMethod?: (...a: unknown[]) => void });
    if (q.callMethod) {
      q.callMethod(...args);
    } else {
      q.queue = q.queue || [];
      q.queue.push(args);
    }
  } as unknown as Window["fbq"] & {
    push?: unknown;
    loaded?: boolean;
    version?: string;
    queue?: unknown[];
  };

  fbqFn.push = fbqFn;
  fbqFn.loaded = true;
  fbqFn.version = "2.0";
  fbqFn.queue = [];
  window.fbq = fbqFn;

  window.fbq("init", pixelId);

  const s = document.createElement("script");
  s.id = "adba-meta-pixel-script";
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const configLoadedRef = useRef(false);
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (configLoadedRef.current) return;
    configLoadedRef.current = true;
    if (isSelfExcluded()) return;

    fetch("/api/analytics?mode=config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; config?: PublicAnalyticsConfig } | null) => {
        const cfg = data?.config;
        if (!cfg || cfg.enabled === false) return;
        if (cfg.ga4Id) injectGa4(cfg.ga4Id);
        if (cfg.metaPixelId) injectMetaPixel(cfg.metaPixelId);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const path = pathname || "/";
    if (path.startsWith("/admin")) return;
    if (lastTrackedRef.current === path) return;
    lastTrackedRef.current = path;
    trackAdbaEvent("page_view", "", path);
  }, [pathname]);

  return null;
}
