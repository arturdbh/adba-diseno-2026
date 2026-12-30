"use client";

export type AdbaEventType =
  | "page_view"
  | "whatsapp_click"
  | "social_click"
  | "assistant_open"
  | "demo_view"
  | "promo_click";

export type TrafficSource =
  | "facebook"
  | "instagram"
  | "tiktok"
  | "google"
  | "direct"
  | "other";

const SESSION_SOURCE_KEY = "adba_traffic_source_v1";
const SELF_EXCLUDE_KEY = "adba_ignore_self_v1";

export function isSelfExcluded(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SELF_EXCLUDE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSelfExcluded(excluded: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (excluded) {
      window.localStorage.setItem(SELF_EXCLUDE_KEY, "1");
    } else {
      window.localStorage.removeItem(SELF_EXCLUDE_KEY);
    }
  } catch {
    // ignore private-mode storage restrictions
  }
}

export function detectTrafficSource(): TrafficSource {
  if (typeof window === "undefined") return "direct";
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = (params.get("utm_source") || params.get("ref") || "").toLowerCase();
    const ref = (document.referrer || "").toLowerCase();
    const combined = `${utm} ${ref}`;

    let detected: TrafficSource | null = null;
    if (
      combined.includes("facebook") ||
      combined.includes("fbclid") ||
      utm === "fb" ||
      params.has("fbclid")
    ) {
      detected = "facebook";
    } else if (
      combined.includes("instagram") ||
      combined.includes("l.instagram") ||
      utm === "ig"
    ) {
      detected = "instagram";
    } else if (combined.includes("tiktok") || utm === "tt") {
      detected = "tiktok";
    } else if (
      combined.includes("google.") ||
      combined.includes("gclid") ||
      params.has("gclid")
    ) {
      detected = "google";
    } else if (ref && !ref.includes("adbadiseno.com") && !ref.includes("localhost")) {
      detected = "other";
    }

    if (detected) {
      window.sessionStorage.setItem(SESSION_SOURCE_KEY, detected);
      return detected;
    }

    const stored = window.sessionStorage.getItem(SESSION_SOURCE_KEY) as TrafficSource | null;
    return stored || "direct";
  } catch {
    return "direct";
  }
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackAdbaEvent(
  type: AdbaEventType,
  label = "",
  customPath?: string
): void {
  if (typeof window === "undefined") return;
  if (isSelfExcluded()) return;
  const path = customPath || window.location.pathname || "/";
  if (path.startsWith("/admin")) return;

  const source = detectTrafficSource();
  const device = window.innerWidth < 768 ? "mobile" : "desktop";
  const payload = JSON.stringify({ type, path, source, label, device });

  // 1. First-party Hostinger PHP telemetry (works with ad-blockers, cookie-free)
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/analytics", blob);
    } else {
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-blocking
  }

  // 2. Forward to Google Analytics 4 if configured & loaded
  try {
    if (typeof window.gtag === "function") {
      if (type === "whatsapp_click") {
        window.gtag("event", "generate_lead", {
          event_category: "conversion",
          event_label: label || path,
          traffic_source: source,
        });
      } else if (type === "page_view") {
        window.gtag("event", "page_view", {
          page_path: path,
          traffic_source: source,
        });
      } else {
        window.gtag("event", type, {
          event_label: label || path,
          traffic_source: source,
        });
      }
    }
  } catch {
    // Non-blocking
  }

  // 3. Forward to Meta Pixel if configured & loaded
  try {
    if (typeof window.fbq === "function") {
      if (type === "whatsapp_click") {
        window.fbq("track", "Contact", {
          content_name: label || path,
          content_category: source,
        });
      } else if (type === "promo_click") {
        window.fbq("track", "Lead", { content_name: label || "promo_2027" });
      } else if (type === "page_view") {
        window.fbq("track", "PageView");
      }
    }
  } catch {
    // Non-blocking
  }
}
