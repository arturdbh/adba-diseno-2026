"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  DollarSign,
  Edit3,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  DEFAULT_PRICE_CATALOG,
  parseRawPriceList,
  PRICE_CATEGORIES,
  PriceCategory,
  PriceItem,
} from "@/lib/runtime/price-catalog";

/* ============================================================
   GESTOR DE LISTA DE PRECIOS DEL ASESOR (PARA /admin)
   - Edición directa inline de cualquier precio (Categoría, Nombre,
     Precio y Notas) con guardado real en Hostinger (/api/prices).
   - Alta rápida de un producto o pegado masivo automático.
   ============================================================ */

const SAMPLE_PLACEHOLDER = `Ejemplo (pega tu lista, un producto por línea):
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick single-item form
  const [newCategory, setNewCategory] = useState<PriceCategory>("DTF UV");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newNotes, setNewNotes] = useState("");

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<PriceItem | null>(null);

  useEffect(() => {
    fetch("/api/prices", { cache: "no-store" })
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

  const persistItems = async (nextItems: PriceItem[], successText: string) => {
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: nextItems }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        items?: PriceItem[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error ||
            "No se pudo guardar en el servidor. Recarga /admin e intenta de nuevo."
        );
        return false;
      }
      if (Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        setItems(nextItems);
      }
      setStatusMsg(successText);
      return true;
    } catch {
      setErrorMsg("Error de conexión al guardar la lista de precios.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<PriceCategory, PriceItem[]>();
    PRICE_CATEGORIES.forEach((cat) => map.set(cat, []));
    items.forEach((item) => {
      const cat = PRICE_CATEGORIES.includes(item.category)
        ? item.category
        : "General";
      const list = map.get(cat) ?? [];
      list.push(item);
      map.set(cat, list);
    });
    return map;
  }, [items]);

  const handleSaveRaw = async (mode: "append" | "replace") => {
    if (!rawText.trim()) return;
    const parsed = parseRawPriceList(rawText);
    if (parsed.length === 0) {
      setErrorMsg(
        "No se detectaron líneas con precio. Usa el formato 'Producto - $250 MXN'."
      );
      return;
    }
    const next = mode === "replace" ? parsed : [...items, ...parsed];
    const ok = await persistItems(
      next,
      `Lista organizada y guardada en vivo (${next.length} precios activos).`
    );
    if (ok) setRawText("");
  };

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice.trim()) return;
    const num = Number(newPrice.replace(/[^0-9.]/g, ""));
    const created: PriceItem = {
      id: `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      category: newCategory,
      name: newName.trim(),
      priceText: newPrice.trim(),
      numericPrice: Number.isFinite(num) && num > 0 ? num : undefined,
      notes: newNotes.trim() || undefined,
    };
    const next = [created, ...items];
    const ok = await persistItems(
      next,
      `Precio "${created.name}" agregado y guardado en vivo.`
    );
    if (ok) {
      setNewName("");
      setNewPrice("");
      setNewNotes("");
    }
  };

  const startEdit = (item: PriceItem) => {
    setEditingId(item.id);
    setEditDraft({ ...item });
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const handleSaveEdit = async () => {
    if (!editDraft || !editDraft.name.trim() || !editDraft.priceText.trim()) {
      return;
    }
    const num = Number(editDraft.priceText.replace(/[^0-9.]/g, ""));
    const updated: PriceItem = {
      ...editDraft,
      name: editDraft.name.trim(),
      priceText: editDraft.priceText.trim(),
      notes: editDraft.notes?.trim() || undefined,
      numericPrice: Number.isFinite(num) && num > 0 ? num : undefined,
    };
    const next = items.map((it) => (it.id === updated.id ? updated : it));
    const ok = await persistItems(
      next,
      `Precio "${updated.name}" actualizado y guardado en vivo.`
    );
    if (ok) {
      setEditingId(null);
      setEditDraft(null);
    }
  };

  const handleRemoveItem = async (id: string) => {
    const next = items.filter((i) => i.id !== id);
    await persistItems(next, `Precio eliminado (${next.length} activos).`);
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
              Agrega, edita o pega tu lista de precios (se guarda al instante).
            </h2>
          </div>
          <span className="rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white">
            {items.length} precios guardados
          </span>
        </div>

        {statusMsg ? (
          <p className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-400/10 px-4 py-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </p>
        ) : null}

        {errorMsg ? (
          <p className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </p>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* LEFT: QUICK ADD + BULK PASTE */}
          <div className="space-y-4 lg:col-span-5">
            {/* Quick single item add */}
            <form
              onSubmit={handleAddSingle}
              className="space-y-2.5 rounded-2xl border border-white/14 bg-black/50 p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[#56b4e9]">
                Agregar 1 producto rápido
              </p>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as PriceCategory)}
                  className="rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs text-white focus:border-[#56b4e9] focus:outline-none"
                >
                  {PRICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Precio (ej. $280 MXN)"
                  className="rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
                />
              </div>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nombre del servicio o producto..."
                className="w-full rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
              />
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Notas opcionales (ej. mínimo 10 pzas, entrega 24h)"
                className="w-full rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="adba-spectrum-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{saving ? "Guardando..." : "Agregar y Guardar"}</span>
              </button>
            </form>

            {/* Bulk paste */}
            <div className="space-y-2.5 rounded-2xl border border-white/14 bg-black/50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                O pega varios renglones de golpe
              </p>
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={SAMPLE_PLACEHOLDER}
                className="w-full rounded-xl border border-white/18 bg-black/75 p-3 text-xs leading-relaxed text-white placeholder:text-white/35 focus:border-[#56b4e9] focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={saving || !rawText.trim()}
                  onClick={() => handleSaveRaw("append")}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#56b4e9]/45 bg-[#56b4e9]/20 px-4 py-2 text-xs font-bold text-[#56b4e9] transition hover:bg-[#56b4e9]/30 disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Agregar lista</span>
                </button>
                <button
                  type="button"
                  disabled={saving || !rawText.trim()}
                  onClick={() => handleSaveRaw("replace")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-45"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Reemplazar todo</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: INLINE EDITABLE LIVE TABLE BY SERVICE */}
          <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1 lg:col-span-7">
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
                  <div className="mt-2.5 divide-y divide-white/[0.08]">
                    {catItems.map((it) => {
                      const isEditing = editingId === it.id && editDraft;
                      if (isEditing) {
                        return (
                          <div key={it.id} className="space-y-2 py-3">
                            <div className="grid gap-2 sm:grid-cols-2">
                              <select
                                value={editDraft.category}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    category: e.target.value as PriceCategory,
                                  })
                                }
                                className="rounded-xl border border-[#56b4e9]/50 bg-black/80 px-2.5 py-1.5 text-xs text-white"
                              >
                                {PRICE_CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                value={editDraft.priceText}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    priceText: e.target.value,
                                  })
                                }
                                className="rounded-xl border border-[#56b4e9]/50 bg-black/80 px-2.5 py-1.5 text-xs font-semibold text-[#f7c624]"
                              />
                            </div>
                            <input
                              type="text"
                              value={editDraft.name}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  name: e.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-[#56b4e9]/50 bg-black/80 px-2.5 py-1.5 text-xs text-white"
                            />
                            <input
                              type="text"
                              value={editDraft.notes || ""}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  notes: e.target.value,
                                })
                              }
                              placeholder="Notas (opcional)"
                              className="w-full rounded-xl border border-white/20 bg-black/80 px-2.5 py-1.5 text-xs text-white/80"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(null);
                                  setEditDraft(null);
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-[11px] text-white/75"
                              >
                                <X className="h-3 w-3" /> Cancelar
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={handleSaveEdit}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3.5 py-1 text-[11px] font-bold text-black hover:bg-emerald-400"
                              >
                                <Check className="h-3 w-3" /> Guardar cambio
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={it.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-white">{it.name}</p>
                            {it.notes ? (
                              <p className="text-[11px] text-white/55">
                                {it.notes}
                              </p>
                            ) : null}
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-semibold text-[#f7c624]">
                              {it.priceText}
                            </span>
                            <button
                              type="button"
                              onClick={() => startEdit(it)}
                              title="Editar este precio"
                              className="rounded-lg border border-white/12 bg-white/[0.06] p-1.5 text-white/70 transition hover:border-[#56b4e9] hover:text-[#56b4e9]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(it.id)}
                              title="Eliminar este precio"
                              className="rounded-lg border border-white/12 bg-white/[0.06] p-1.5 text-white/50 transition hover:border-rose-400 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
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
