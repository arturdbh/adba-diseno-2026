"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Sparkles } from "lucide-react";

export function DemoTopBar({
  packageName,
  price,
  clientName,
  accent,
}: {
  packageName: string;
  price: string;
  clientName: string;
  accent: string;
}) {
  const waMsg = `Hola ADBA ad [Páginas Web] Estuve probando el sitio demo "${clientName}" del ${packageName} (${price}) y quiero una página así para mi negocio.`;

  return (
    <div className="sticky top-0 z-50 border-b border-white/15 bg-black/90 text-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/estados/web"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Volver a ADBA Web</span>
          </Link>
          <span className="hidden items-center gap-1.5 text-xs text-white/75 md:inline-flex">
            <Sparkles className="h-3.5 w-3.5" style={{ color: accent }} />
            <span>
              Demo funcional · <strong className="text-white">{packageName}</strong> ({price})
            </span>
          </span>
        </div>

        <a
          href={`https://wa.me/525583938608?text=${encodeURIComponent(waMsg)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-bold text-[#042411] shadow-md transition hover:brightness-110"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>Quiero una web así</span>
        </a>
      </div>
    </div>
  );
}
