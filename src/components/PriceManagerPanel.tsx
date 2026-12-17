"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, DollarSign, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  DEFAULT_PRICE_CATALOG,
  PRICE_CATEGORIES,
  PriceCategory,
  PriceItem,
} from "@/lib/runtime/price-catalog";

/* ============================================================
   GESTOR DE LISTA DE PRECIOS DEL ASESOR (PARA /admin)
   Pegas tu lista en texto libre y el sistema la organiza
   automáticamente por servicio para que el Asesor dé precios reales.
   ============================================================ */

const SAMPLE_PLACEHOLDER = `Ejemplo (pega aquí tu lista, un producto por línea):
DTF Textil por metro - $280 MXN
Playera negra estampada DTF - $195
Gorra personalizada DTF Textil - $160
Mandil personalizado - $240
DTF UV planilla 30x50 cm - $320
Termo acero DTF UV - $250
Impresión Konica Tabloide 33x48 couché 300g - $18
Impresión Konica Banner 33x120 cm - $95
Diseño de logotipo profesional - $1,500
Formateo PC + Office - $650`;

export function PriceManagerPanel() {
  const [items, setItems] = useState<PriceItem[]>(DEFAULT_PRICE_CATALOG);
  const [rawText, setRawText] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/prices")
      .then((r) => r.json())
      .then((d: { items?: PriceItem[] }) => {
        if (Array.isArray(d.items) && d.items.length > 0) {
          setItems(d.items);
        }
      })
      .catch(() => {
        // fallback to defaults
      });
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<PriceCategory, PriceItem[]>();
    PRICE_CATEGORIES.forEach((cat) => map.set(cat, []));
    items.forEach((item) => {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    });
    return map;
  }, [items]);

  const handleSaveRaw = async (mode: "append" | "replace") => {
    if (!rawText.trim()) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText, mode }),
      });
      const data = (await res.json()) as { ok?: boolean; items?: PriceItem[] };
      if (data.ok && Array.isArray(data.items)) {
        setItems(data.items);
        setRawText("");
        setStatusMsg(
          `Lista organizada y guardada (${data.items.length} precios activos). El Asesor ya responde con estos precios.`
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveItem = async (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    await fetch("/api/prices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: next }),
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 lg:px-8">
      <div
        style={{ "--card-glow": "rgba(86, 180, 233, 0.42)" } as React.CSSProperties}
        className="apple-glass rounded-[30px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#56b4e9]">
              <DollarSign className="h-3.5 w-3.5" />
              Base de Precios en Vivo del Asesor
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-white">
              Pega tu lista de precios y el sistema los acomoda automáticamente.
            </h2>
          </div>
          <span className="rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white">
            {items.length} precios cargados
          </span>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* LEFT: PASTE RAW LIST */}
          <div className="space-y-3 lg:col-span-5">
            <textarea
              rows={9}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={SAMPLE_PLACEHOLDER}
              className="w-full rounded-2xl border border-white/18 bg-black/65 p-4 text-xs leading-relaxed text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving || !rawText.trim()}
                onClick={() => handleSaveRaw("append")}
                className="adba-spectrum-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Agregar y Organizar</span>
              </button>

              <button
                type="button"
                disabled={saving || !rawText.trim()}
                onClick={() => handleSaveRaw("replace")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-45"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Reemplazar Todo</span>
              </button>
            </div>

            {statusMsg ? (
              <p className="flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMsg}</span>
              </p>
            ) : null}
          </div>

          {/* RIGHT: AUTO-ORGANIZED LIVE TABLE BY SERVICE */}
          <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1 lg:col-span-7">
            {PRICE_CATEGORIES.map((cat) => {
              const catItems = grouped.get(cat) ?? [];
              if (catItems.length === 0) return null;
              return (
                <div
                  key={cat}
                  className="rounded-2xl border border-white/12 bg-black/50 p-4"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#56b4e9]">
                    {cat} ({catItems.length})
                  </p>
                  <div className="mt-2.5 divide-y divide-white/[0.07]">
                    {catItems.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center justify-between gap-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-white">{it.name}</p>
                          {it.notes ? (
                            <p className="text-[11px] text-white/55">
                              {it.notes}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="font-semibold text-[#f7c624]">
                            {it.priceText}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(it.id)}
                            aria-label={`Eliminar ${it.name}`}
                            className="text-white/40 transition hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
