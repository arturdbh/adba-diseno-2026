"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react";

/* ============================================================
   ADMIN AUTH GATE — PROTECCIÓN CRIPTOGRÁFICA PARA /admin
   - Sin contraseña por defecto (fail-closed).
   - Permite cambiar la contraseña directamente desde /admin
     (se guarda encriptada en data/admin-auth.json).
   ============================================================ */

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Change-password modal state
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (!pwModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPwModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pwModalOpen]);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { authenticated?: boolean; configured?: boolean }) => {
        setAuthenticated(Boolean(d.authenticated));
        setConfigured(d.configured !== false);
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (res.ok && data.authenticated) {
        setAuthenticated(true);
        setPassword("");
      } else {
        setError(data.error || "Contraseña incorrecta.");
      }
    } catch {
      setError("Error de conexión al iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (newPassword.trim().length < 8) {
      setPwError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("La nueva contraseña y la confirmación no coinciden.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };
      if (res.ok && data.ok) {
        setPwSuccess(
          data.message ||
            "Contraseña actualizada y guardada en el servidor correctamente."
        );
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPwError(data.error || "No se pudo cambiar la contraseña.");
      }
    } catch {
      setPwError("Error de conexión al actualizar la contraseña.");
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center text-xs text-white/60">
        Verificando sesión de administrador...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-12">
        <form
          onSubmit={handleLogin}
          style={
            {
              "--card-glow": "rgba(86, 180, 233, 0.45)",
            } as React.CSSProperties
          }
          className="apple-glass w-full max-w-md rounded-[30px] p-8 text-white"
        >
          <div className="flex items-center justify-between">
            <img
              src="/images/adba-logo.png"
              alt="ADBA ad"
              width={512}
              height={198}
              className="h-9 w-auto object-contain"
            />
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-semibold text-[#56b4e9]">
              <Lock className="h-3 w-3" /> Acceso Protegido
            </span>
          </div>

          <h1 className="font-display mt-6 text-2xl font-semibold">
            Panel de Administración ADBA
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-white/65">
            Inicia sesión para editar tu lista de precios, el Asesor, el
            cintillo y los textos del sitio en vivo.
          </p>

          {!configured ? (
            <div className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
              <p className="font-semibold text-amber-300">
                Configuración inicial de seguridad requerida
              </p>
              <p className="mt-1">
                Por seguridad no existe contraseña por defecto. En Hostinger
                (Administrador de Archivos), crea{" "}
                <code className="font-mono text-white">
                  public_html/data/set-password.txt
                </code>{" "}
                con tu contraseña privada (mínimo 8 caracteres) y recarga esta
                página; se encriptará y borrará automáticamente.
              </p>
            </div>
          ) : null}

          <div className="mt-5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-white/80"
            >
              Contraseña de Administrador
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña..."
              className="mt-2 w-full rounded-2xl border border-white/18 bg-black/65 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
            />
          </div>

          {error ? (
            <p className="mt-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting || !configured}
            className="adba-spectrum-btn mt-5 flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{submitting ? "Verificando..." : "Entrar al Panel"}</span>
          </button>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-white/60 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver al sitio público</span>
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-40 border-b border-white/12 bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-semibold text-white">
              Sesión de Administrador activa
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPwError(null);
                setPwSuccess(null);
                setPwModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#56b4e9]/40 bg-[#56b4e9]/15 px-3 py-1 text-[11px] font-medium text-[#56b4e9] transition hover:bg-[#56b4e9]/25"
            >
              <KeyRound className="h-3 w-3" />
              <span>Cambiar contraseña</span>
            </button>

            <Link
              href="/"
              className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              Ver sitio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-3 py-1 text-[11px] font-medium text-rose-200 transition hover:bg-rose-500/25"
            >
              <LogOut className="h-3 w-3" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      {pwModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <form
            onSubmit={handleChangePassword}
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-password-title"
            style={
              {
                "--card-glow": "rgba(86, 180, 233, 0.45)",
              } as React.CSSProperties
            }
            className="apple-glass relative w-full max-w-md rounded-[28px] p-6 text-white"
          >
            <button
              type="button"
              onClick={() => setPwModalOpen(false)}
              aria-label="Cerrar"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/75 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-[#56b4e9]">
              <KeyRound className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Seguridad de Cuenta
              </span>
            </div>
            <h2
              id="change-password-title"
              className="font-display mt-2 text-xl font-semibold text-white"
            >
              Cambiar contraseña de administrador
            </h2>
            <p className="mt-1 text-xs text-white/65">
              Se guarda encriptada en el servidor y cierra automáticamente
              sesiones antiguas en otros dispositivos.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="admin-current-password"
                  className="block text-[11px] font-medium text-white/80"
                >
                  Contraseña actual
                </label>
                <input
                  id="admin-current-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Tu contraseña actual"
                  className="mt-1 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-new-password"
                  className="block text-[11px] font-medium text-white/80"
                >
                  Nueva contraseña (mínimo 8 caracteres)
                </label>
                <input
                  id="admin-new-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nueva contraseña segura..."
                  className="mt-1 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-[11px] font-medium text-white/80"
                >
                  Confirmar nueva contraseña
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite la nueva contraseña..."
                  className="mt-1 w-full rounded-xl border border-white/18 bg-black/65 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#56b4e9] focus:outline-none"
                />
              </div>
            </div>

            {pwError ? (
              <p className="mt-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {pwError}
              </p>
            ) : null}

            {pwSuccess ? (
              <p className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{pwSuccess}</span>
              </p>
            ) : null}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                className="rounded-full border border-white/18 bg-white/10 px-4 py-2 text-xs font-medium text-white/80 transition hover:bg-white/20"
              >
                Cerrar
              </button>
              <button
                type="submit"
                disabled={pwSaving}
                className="adba-spectrum-btn rounded-full px-5 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-50"
              >
                {pwSaving ? "Guardando..." : "Guardar nueva contraseña"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {children}
    </div>
  );
}
