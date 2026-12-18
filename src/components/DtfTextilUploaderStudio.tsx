"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eraser,
  MessageCircle,
  RotateCcw,
  Upload,
} from "lucide-react";
import {
  loadImageElement,
  ProcessedLogo,
  processUploadedLogo,
  renderTextileComposite,
} from "@/lib/image/logo-processor";
import {
  createStudioGarmentImage,
  TextileGarmentId,
} from "@/lib/image/textile-garments";

/* ============================================================
   PROBADOR REALISTA DTF TEXTIL — 5 PRENDAS Y PROMOCIONALES TEXTILES
   Playera · Gorra · Mandil · Sudadera · Tote Bag
   Cada uno disponible en Negro, Blanco y 6 colores más.
   - Remoción automática de fondo blanco (aun en PNG/JPG).
   - Adaptación real con pliegues y sombras de la tela en <canvas>.
   ============================================================ */

interface GarmentSpec {
  id: TextileGarmentId;
  label: string;
  subtitle: string;
  defaultX: number;
  defaultY: number;
  defaultScale: number;
  pocketX: number;
  pocketY: number;
}

const GARMENTS: GarmentSpec[] = [
  {
    id: "playera",
    label: "Playera",
    subtitle: "Algodón 100% / Poliéster",
    defaultX: 50,
    defaultY: 38,
    defaultScale: 100,
    pocketX: 55.5,
    pocketY: 32,
  },
  {
    id: "gorra",
    label: "Gorra",
    subtitle: "Gorra clásica / Trucker",
    defaultX: 50,
    defaultY: 39,
    defaultScale: 66,
    pocketX: 50,
    pocketY: 39,
  },
  {
    id: "mandil",
    label: "Mandil",
    subtitle: "Cafetería, cocina y barbería",
    defaultX: 50,
    defaultY: 42,
    defaultScale: 84,
    pocketX: 50,
    pocketY: 71,
  },
  {
    id: "sudadera",
    label: "Sudadera",
    subtitle: "Hoodie felpa premium",
    defaultX: 50,
    defaultY: 41,
    defaultScale: 88,
    pocketX: 56,
    pocketY: 34,
  },
  {
    id: "totebag",
    label: "Tote Bag",
    subtitle: "Bolsa ecológica de loneta",
    defaultX: 50,
    defaultY: 61,
    defaultScale: 105,
    pocketX: 50,
    pocketY: 54,
  },
];

interface ShirtColorOption {
  id: string;
  label: string;
  swatch: string;
  isBlackBase: boolean;
  tintHex: string | null;
  isLight: boolean;
}

const FABRIC_COLORS: ShirtColorOption[] = [
  {
    id: "negro",
    label: "Negro",
    swatch: "#16161a",
    isBlackBase: true,
    tintHex: null,
    isLight: false,
  },
  {
    id: "blanco",
    label: "Blanco",
    swatch: "#f5f5f7",
    isBlackBase: false,
    tintHex: null,
    isLight: true,
  },
  {
    id: "gris",
    label: "Gris Jaspe",
    swatch: "#9ca3af",
    isBlackBase: false,
    tintHex: "#9ca3af",
    isLight: true,
  },
  {
    id: "marino",
    label: "Azul Marino",
    swatch: "#1e3a5f",
    isBlackBase: false,
    tintHex: "#1d3b66",
    isLight: false,
  },
  {
    id: "rojo",
    label: "Rojo",
    swatch: "#dc2626",
    isBlackBase: false,
    tintHex: "#c81e1e",
    isLight: false,
  },
  {
    id: "verde",
    label: "Verde Botella",
    swatch: "#15803d",
    isBlackBase: false,
    tintHex: "#166534",
    isLight: false,
  },
  {
    id: "mostaza",
    label: "Mostaza",
    swatch: "#eab308",
    isBlackBase: false,
    tintHex: "#d49b1a",
    isLight: true,
  },
  {
    id: "morado",
    label: "Morado",
    swatch: "#7c3aed",
    isBlackBase: false,
    tintHex: "#6d28d9",
    isLight: false,
  },
];

export function DtfTextilUploaderStudio({
  accentHex = "#e52521",
  glowRgba = "rgba(229, 37, 33, 0.45)",
}: {
  accentHex?: string;
  glowRgba?: string;
}) {
  const [garmentId, setGarmentId] = useState<TextileGarmentId>("playera");
  const [colorId, setColorId] = useState<string>("negro");
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("Logo de muestra ADBA");
  const [scalePct, setScalePct] = useState(100);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(38);
  const [removeWhiteBg, setRemoveWhiteBg] = useState(true);
  const [bgThreshold, setBgThreshold] = useState(34);
  const [detectedWhiteBg, setDetectedWhiteBg] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const processedLogoCacheRef = useRef<{
    key: string;
    result: ProcessedLogo;
  } | null>(null);

  const garment =
    GARMENTS.find((g) => g.id === garmentId) ?? GARMENTS[0];
  const color =
    FABRIC_COLORS.find((c) => c.id === colorId) ?? FABRIC_COLORS[0];
  const activeLogoSrc = uploadedUrl || "/images/adba-logo.png";

  useEffect(() => {
    return () => {
      if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    };
  }, [uploadedUrl]);

  const handleSelectGarment = (nextId: TextileGarmentId) => {
    const spec = GARMENTS.find((g) => g.id === nextId) ?? GARMENTS[0];
    setGarmentId(nextId);
    setPosX(spec.defaultX);
    setPosY(spec.defaultY);
    setScalePct(spec.defaultScale);
  };

  // Real-time Canvas Fabric Fold Displacement (Cached ProcessedLogo + rAF Throttle)
  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    async function draw() {
      const canvas = canvasRef.current;
      if (!canvas) return;

      try {
        const baseKey = `${garment.id}-${color.isBlackBase ? "black" : "white"}`;
        let garmentImg = imageCacheRef.current[baseKey];

        if (!garmentImg) {
          if (garment.id === "playera") {
            const path = color.isBlackBase
              ? "/images/before-blank-tee.jpg"
              : "/images/blank-white-tee.jpg";
            garmentImg = await loadImageElement(path);
          } else {
            garmentImg = await createStudioGarmentImage(
              garment.id,
              color.isBlackBase ? "black" : "white"
            );
          }
          imageCacheRef.current[baseKey] = garmentImg;
        }

        let logoImg = imageCacheRef.current[activeLogoSrc];
        if (!logoImg) {
          logoImg = await loadImageElement(activeLogoSrc);
          imageCacheRef.current[activeLogoSrc] = logoImg;
        }

        if (cancelled) return;

        const procKey = `${activeLogoSrc}|${removeWhiteBg}|${bgThreshold}`;
        let processed: ProcessedLogo;
        if (processedLogoCacheRef.current?.key === procKey) {
          processed = processedLogoCacheRef.current.result;
        } else {
          processed = processUploadedLogo(logoImg, {
            removeWhiteBg,
            threshold: bgThreshold,
          });
          processedLogoCacheRef.current = { key: procKey, result: processed };
          setDetectedWhiteBg(processed.hadLightBackground);
        }

        rafId = window.requestAnimationFrame(() => {
          if (cancelled) return;
          renderTextileComposite({
            targetCanvas: canvas,
            shirtImg: garmentImg,
            tintHex: color.tintHex,
            isLightShirt: color.isLight,
            logo: processed,
            centerXNorm: posX / 100,
            centerYNorm: posY / 100,
            scale: scalePct / 100,
          });
        });
      } catch {
        // ignore transient image load errors
      }
    }

    draw();
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [
    garment,
    color,
    activeLogoSrc,
    scalePct,
    posX,
    posY,
    removeWhiteBg,
    bgThreshold,
  ]);

  const handleFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (uploadedUrl) {
      delete imageCacheRef.current[uploadedUrl];
      URL.revokeObjectURL(uploadedUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setUploadedUrl(nextUrl);
    setFileName(file.name);
  };

  const handleReset = () => {
    if (uploadedUrl) {
      delete imageCacheRef.current[uploadedUrl];
      URL.revokeObjectURL(uploadedUrl);
    }
    setUploadedUrl(null);
    setFileName("Logo de muestra ADBA");
    setScalePct(garment.defaultScale);
    setPosX(garment.defaultX);
    setPosY(garment.defaultY);
    setRemoveWhiteBg(true);
    setBgThreshold(34);
  };

  const applyPreset = (preset: "center" | "pocket" | "large") => {
    if (preset === "pocket") {
      setPosX(garment.pocketX);
      setPosY(garment.pocketY);
      setScalePct(Math.max(42, Math.round(garment.defaultScale * 0.55)));
    } else if (preset === "large") {
      setPosX(garment.defaultX);
      setPosY(garment.defaultY + 2);
      setScalePct(Math.min(140, Math.round(garment.defaultScale * 1.25)));
    } else {
      setPosX(garment.defaultX);
      setPosY(garment.defaultY);
      setScalePct(garment.defaultScale);
    }
  };

  const handleDownloadPreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const filename = `adba-dtf-textil-${garment.id}-${color.id}.png`;
    const triggerDownload = (href: string, revoke?: boolean) => {
      const link = document.createElement("a");
      link.download = filename;
      link.href = href;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (revoke) {
        window.setTimeout(() => URL.revokeObjectURL(href), 1500);
      }
      setDownloadedNotice(true);
      window.setTimeout(() => setDownloadedNotice(false), 3800);
    };

    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) {
          triggerDownload(URL.createObjectURL(blob), true);
        } else {
          triggerDownload(canvas.toDataURL("image/png"));
        }
      }, "image/png");
    } else {
      triggerDownload(canvas.toDataURL("image/png"));
    }
  };

  const handleQuoteWhatsApp = () => {
    const msg = `Hola ADBA ad [DTF Textil] Probé mi diseño (${fileName}) en ${garment.label} color ${color.label} y quiero cotizarlo.`;
    window.open(
      `https://wa.me/525583938608?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section className="mt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: accentHex }}
          >
            Simulador Realista DTF Textil · 5 Artículos en 8 Colores
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Prueba tu logo en Playera, Gorra, Mandil, Sudadera o Tote Bag.
          </h2>
        </div>
        <span className="text-xs text-white/60">
          Quita automáticamente fondo blanco de PNG o JPG
        </span>
      </div>

      <div
        style={{ "--card-glow": glowRgba } as React.CSSProperties}
        className="apple-glass grid gap-6 rounded-[30px] p-5 lg:grid-cols-12 lg:p-6"
      >
        {/* LEFT: GARMENT & COLOR SELECTORS + REAL CANVAS */}
        <div className="lg:col-span-7">
          {/* 5 Textile Products Tabs */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-black/55 p-1.5 backdrop-blur-xl">
              {GARMENTS.map((item) => {
                const active = item.id === garment.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectGarment(item.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-white text-black shadow-md"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-white/60">{garment.subtitle}</span>
          </div>

          {/* 8 Colors Swatches */}
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {FABRIC_COLORS.map((c) => {
              const active = c.id === color.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorId(c.id)}
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? "border-white bg-white text-black shadow-md"
                      : "border-white/18 bg-black/50 text-white/80 hover:border-white/40 hover:text-white"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/30"
                    style={{ backgroundColor: c.swatch }}
                  />
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] border border-white/15 bg-black">
            <canvas
              ref={canvasRef}
              className="h-full w-full object-cover"
            />
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/18 bg-black/75 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
              {garment.label} {color.label} · Adaptado a pliegues reales
            </span>

            <button
              type="button"
              onClick={handleDownloadPreview}
              title="Descargar vista previa en PNG para enviar por WhatsApp"
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/80 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-white/50 hover:bg-white hover:text-black"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Descargar vista previa</span>
            </button>

            {detectedWhiteBg && removeWhiteBg ? (
              <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 backdrop-blur-md">
                <CheckCircle2 className="h-3 w-3" />
                Fondo blanco removido
              </span>
            ) : null}
          </div>
        </div>

        {/* RIGHT: UPLOAD + AUTO-TRANSPARENCY + PLACEMENT CONTROLS */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-4 text-center transition ${
                dragging
                  ? "border-white bg-white/15"
                  : "border-white/25 bg-black/45 hover:border-white/50 hover:bg-white/[0.08]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="hidden"
              />
              <div
                className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl shadow-lg"
                style={{ backgroundColor: accentHex }}
              >
                <Upload className="h-5 w-5 text-white" />
              </div>
              <p className="mt-2.5 text-sm font-semibold text-white">
                Sube tu logo o imagen (PNG o JPG)
              </p>
              <p className="mt-1 truncate text-xs text-white/60">
                Archivo activo: <span className="text-white/95">{fileName}</span>
              </p>
            </div>

            {/* Auto White Background Cleaner + Presets */}
            <div className="rounded-2xl border border-white/12 bg-black/45 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setRemoveWhiteBg((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                    removeWhiteBg
                      ? "bg-white text-black"
                      : "border border-white/20 bg-white/[0.06] text-white/80"
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>
                    {removeWhiteBg
                      ? "Quitar fondo blanco: SÍ"
                      : "Quitar fondo blanco: NO"}
                  </span>
                </button>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyPreset("center")}
                    className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/18"
                  >
                    Centro
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("pocket")}
                    className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/18"
                  >
                    Pequeño
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("large")}
                    className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/18"
                  >
                    Grande
                  </button>
                </div>
              </div>

              {removeWhiteBg ? (
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/70">Limpieza de borde blanco</span>
                    <span className="text-white">{bgThreshold}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Limpieza de borde blanco"
                    min={10}
                    max={80}
                    value={bgThreshold}
                    onChange={(e) => setBgThreshold(Number(e.target.value))}
                    className="adba-slider w-full"
                  />
                </div>
              ) : null}
            </div>

            {/* Fine Placement */}
            <div className="space-y-3 rounded-2xl border border-white/12 bg-black/45 p-3.5">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-white/75">Tamaño del estampado</span>
                  <span className="font-semibold text-white">{scalePct}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Tamaño del estampado"
                  min={35}
                  max={145}
                  value={scalePct}
                  onChange={(e) => setScalePct(Number(e.target.value))}
                  className="adba-slider w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/70">Horizontal</span>
                    <span className="text-white">{Math.round(posX)}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Posición horizontal del estampado"
                    min={40}
                    max={60}
                    step={0.5}
                    value={posX}
                    onChange={(e) => setPosX(Number(e.target.value))}
                    className="adba-slider w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/70">Vertical</span>
                    <span className="text-white">{Math.round(posY)}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Posición vertical del estampado"
                    min={24}
                    max={74}
                    step={0.5}
                    value={posY}
                    onChange={(e) => setPosY(Number(e.target.value))}
                    className="adba-slider w-full"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11px] text-white/60 transition hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reiniciar</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {downloadedNotice ? (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-[11px] font-medium text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Vista previa PNG descargada. ¡Adjúntala en tu WhatsApp para cotizar exacto!
                </span>
              </div>
            ) : null}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadPreview}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/12 py-3 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/22"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Descargar vista previa PNG</span>
              </button>

              <button
                type="button"
                onClick={handleQuoteWhatsApp}
                className="inline-flex flex-[1.4] items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-xs font-bold text-[#042411] shadow-[0_12px_28px_-6px_rgba(37,211,102,0.55)] transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Cotizar {garment.label}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
