"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { Check, Edit3, RotateCcw, Settings, X } from "lucide-react";

/* ============================================================
   SITE CONTENT PROVIDER — EDICIÓN EN VIVO DE CUALQUIER TEXTO
   - Carga los textos personalizados desde /api/site-content
     (guardados en Hostinger en data/site-content.json).
   - Cuando el administrador activa "Modo Edición en Vivo", puede
     hacer clic directamente sobre cualquier texto del sitio para
     modificarlo y guardarlo al instante.
   ============================================================ */

interface ActiveEditorModal {
  id: string;
  label: string;
  fallback: string;
  value: string;
  multiline: boolean;
}

interface SiteContentContextValue {
  texts: Record<string, string>;
  editMode: boolean;
  isAdmin: boolean;
  getText: (id: string, fallback: string) => string;
  setEditMode: (enabled: boolean) => void;
  saveText: (id: string, value: string) => Promise<boolean>;
  saveBulkTexts: (
    updates: Record<string, string | null>
  ) => Promise<{ ok: boolean; error?: string }>;
  openInlineEditor: (
    id: string,
    fallback: string,
    multiline?: boolean,
    label?: string
  ) => void;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  texts: {},
  editMode: false,
  isAdmin: false,
  getText: (_id, fallback) => fallback,
  setEditMode: () => {},
  saveText: async () => false,
  saveBulkTexts: async () => ({ ok: false }),
  openInlineEditor: () => {},
});

export function SiteContentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [editMode, setEditModeState] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [modal, setModal] = useState<ActiveEditorModal | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/site-content", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { texts?: Record<string, string> }) => {
        if (d.texts && typeof d.texts === "object") {
          setTexts(d.texts);
        }
      })
      .catch(() => {
        // use built-in defaults
      });

    // Only verify admin session if admin previously enabled live edit mode
    try {
      if (window.sessionStorage.getItem("adba_live_edit") === "1") {
        fetch("/api/admin/auth", { cache: "no-store" })
          .then((r) => r.json())
          .then((d: { authenticated?: boolean }) => {
            if (d.authenticated) {
              setIsAdmin(true);
              setEditModeState(true);
            } else {
              window.sessionStorage.removeItem("adba_live_edit");
            }
          })
          .catch(() => {});
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const setEditMode = useCallback((enabled: boolean) => {
    setEditModeState(enabled);
    if (enabled) setIsAdmin(true);
    try {
      if (enabled) {
        window.sessionStorage.setItem("adba_live_edit", "1");
      } else {
        window.sessionStorage.removeItem("adba_live_edit");
      }
    } catch {
      // ignore
    }
  }, []);

  const getText = useCallback(
    (id: string, fallback: string) => {
      const custom = texts[id];
      return typeof custom === "string" && custom.length > 0 ? custom : fallback;
    },
    [texts]
  );

  const saveText = useCallback(async (id: string, value: string) => {
    try {
      const res = await fetch("/api/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: id, value }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        texts?: Record<string, string>;
      };
      if (res.ok && data.ok) {
        if (data.texts && typeof data.texts === "object") {
          setTexts(data.texts);
        } else {
          setTexts((prev) => {
            const next = { ...prev };
            if (!value) delete next[id];
            else next[id] = value;
            return next;
          });
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const saveBulkTexts = useCallback(
    async (updates: Record<string, string | null>) => {
      try {
        const res = await fetch("/api/site-content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texts: updates, mode: "merge" }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          texts?: Record<string, string>;
          error?: string;
        };
        if (res.ok && data.ok) {
          if (data.texts && typeof data.texts === "object") {
            setTexts(data.texts);
          }
          return { ok: true };
        }
        return {
          ok: false,
          error: data.error || "No se pudo guardar en el servidor.",
        };
      } catch {
        return { ok: false, error: "Error de conexión al guardar textos." };
      }
    },
    []
  );

  const openInlineEditor = useCallback(
    (id: string, fallback: string, multiline = false, label?: string) => {
      setModalError(null);
      setModal({
        id,
        label: label || id,
        fallback,
        value: getText(id, fallback),
        multiline,
      });
    },
    [getText]
  );

  const handleModalSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    setModalError(null);
    const trimmed = modal.value.trim();
    const toStore = trimmed === modal.fallback.trim() ? "" : trimmed;
    const ok = await saveText(modal.id, toStore);
    setSaving(false);
    if (ok) {
      setModal(null);
    } else {
      setModalError(
        "No se pudo guardar. Verifica que tu sesión de /admin siga activa."
      );
    }
  };

  const handleModalRestore = async () => {
    if (!modal) return;
    setSaving(true);
    const ok = await saveText(modal.id, "");
    setSaving(false);
    if (ok) setModal(null);
  };

  return (
    <SiteContentContext.Provider
      value={{
        texts,
        editMode,
        isAdmin,
        getText,
        setEditMode,
        saveText,
        saveBulkTexts,
        openInlineEditor,
      }}
    >
      {children}

      {/* Floating Admin Live-Edit Indicator Bar (ONLY visible to Artur in editMode) */}
      {editMode ? (
        <div className="fixed bottom-4 left-4 z-50 flex flex-wrap items-center gap-2 rounded-full border border-[#56b4e9]/60 bg-black/90 px-4 py-2 text-xs text-white shadow-[0_12px_36px_rgba(86,180,233,0.35)] backdrop-blur-xl">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#56b4e9]">
            <Edit3 className="h-3.5 w-3.5" />
            Modo Edición en Vivo
          </span>
          <span className="hidden text-white/65 sm:inline">
            · Haz clic en cualquier texto con borde azul para editarlo
          </span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
          >
            <Settings className="h-3 w-3" /> Panel Admin
          </Link>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="inline-flex items-center gap-1 rounded-full bg-rose-500/25 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/40"
          >
            <X className="h-3 w-3" /> Salir
          </button>
        </div>
      ) : null}

      {/* Instant Inline Text Editor Modal */}
      {modal ? (
        <div
          onClick={() => setModal(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleModalSave}
            onClick={(e) => e.stopPropagation()}
            style={
              {
                "--card-glow": "rgba(86, 180, 233, 0.55)",
              } as React.CSSProperties
            }
            className="apple-glass w-full max-w-lg rounded-[26px] p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#56b4e9]">
                <Edit3 className="h-3.5 w-3.5" /> Editar texto en vivo
              </span>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-full bg-white/10 p-1.5 text-white/75 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 font-mono text-[11px] text-white/50">
              {modal.label}
            </p>

            {modal.multiline ? (
              <textarea
                rows={4}
                autoFocus
                value={modal.value}
                onChange={(e) =>
                  setModal({ ...modal, value: e.target.value })
                }
                className="mt-3 w-full rounded-2xl border border-[#56b4e9]/50 bg-black/75 p-3.5 text-sm leading-relaxed text-white focus:outline-none"
              />
            ) : (
              <input
                type="text"
                autoFocus
                value={modal.value}
                onChange={(e) =>
                  setModal({ ...modal, value: e.target.value })
                }
                className="mt-3 w-full rounded-2xl border border-[#56b4e9]/50 bg-black/75 px-4 py-3 text-sm text-white focus:outline-none"
              />
            )}

            {modalError ? (
              <p className="mt-2 text-xs text-rose-300">{modalError}</p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleModalRestore}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] text-white/70 hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" /> Restaurar original
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 hover:bg-white/10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="adba-spectrum-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{saving ? "Guardando..." : "Guardar en vivo"}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}

export function useLiveText(id: string, fallback: string): string {
  const { getText } = useSiteContent();
  return getText(id, fallback);
}

export function LiveText({
  id,
  fallback,
  multiline = false,
  className = "",
  label,
}: {
  id: string;
  fallback: string;
  multiline?: boolean;
  className?: string;
  label?: string;
}) {
  const { getText, editMode, openInlineEditor } = useSiteContent();
  const value = getText(id, fallback);

  if (!editMode) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span
      role="button"
      tabIndex={0}
      title="Clic para editar este texto en vivo"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openInlineEditor(id, fallback, multiline, label);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openInlineEditor(id, fallback, multiline, label);
        }
      }}
      className={`${className} cursor-pointer rounded-md border border-dashed border-[#56b4e9]/80 bg-[#56b4e9]/15 px-1 transition hover:bg-[#56b4e9]/30`}
    >
      {value}
    </span>
  );
}
