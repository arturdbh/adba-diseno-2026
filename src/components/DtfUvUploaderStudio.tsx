"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eraser,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  loadImageElement,
  ProcessedLogo,
  processUploadedLogo,
  renderRigidUvComposite,
} from "@/lib/image/logo-processor";

/* ============================================================
   PROBADOR REALISTA DTF UV — 5 RÍGIDOS CON ADAPTACIÓN CILÍNDRICA
   Termo · Taza · Vaso de Cristal · Pluma · Placa Acrílico
   - Quita fondo blanco automáticamente (aun en PNG/JPG).
   - Adapta el logotipo a la curvatura cilíndrica e iluminación real.
   ============================================================ */

type UvProductId = "termo" | "taza" | "vaso" | "pluma" | "acrilico";

interface RigidProductSpec {
  label: string;
  subtitle: string;
  image: string | null; // null = studio-rendered beveled acrylic plaque
  centerX: number;
  centerY: number;
  maxW: number;
  maxH: number;
  surfaceType: "cylinder_vertical" | "cylinder_horizontal" | "flat_matte" | "glass";
}

const UV_PRODUCTS: Record<UvProductId, RigidProductSpec> = {
  termo: {
    label: "Termo",
    subtitle: "Acero insulado negro mate",
    image: "/images/before-blank-thermos.jpg",
    centerX: 0.5,
    centerY: 0.47,
    maxW: 0.145,
    maxH: 0.3,
    surfaceType: "cylinder_vertical",
  },
  taza: {
    label: "Taza",
    subtitle: "Cerámica negra mate 11oz",
    image: "/images/blank-mug-studio.jpg",
    centerX: 0.495,
    centerY: 0.53,
    maxW: 0.195,
    maxH: 0.32,
    surfaceType: "cylinder_vertical",
  },
  vaso: {
    label: "Vaso de Cristal",
    subtitle: "Vaso vidrio esmerilado 16oz",
    image: "/images/blank-glass-cup.jpg",
    centerX: 0.5,
    centerY: 0.49,
    maxW: 0.165,
    maxH: 0.32,
    surfaceType: "glass",
  },
  pluma: {
    label: "Pluma",
    subtitle: "Bolígrafo metálico aluminio",
    image: "/images/blank-pen-studio.jpg",
    centerX: 0.43,
    centerY: 0.5,
    maxW: 0.24,
    maxH: 0.068,
    surfaceType: "cylinder_horizontal",
  },
  acrilico: {
    label: "Placa Acrílico",
    subtitle: "Acrílico negro brillante biselado",
    image: null,
    centerX: 0.5,
    centerY: 0.47,
    maxW: 0.28,
    maxH: 0.32,
    surfaceType: "flat_matte",
  },
};

/**
 * Generates a high-DPI dark studio beveled acrylic plaque image on pure #000000
 * so the compositor has realistic lighting, reflection, and glass edge bevels.
 */
function createAcrylicPlaqueImage(): Promise<HTMLImageElement> {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 720;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, 1280, 720);

  // Subtle ambient rim glow behind plaque
  const bgGlow = ctx.createRadialGradient(640, 340, 60, 640, 340, 420);
  bgGlow.addColorStop(0, "rgba(86, 180, 233, 0.14)");
  bgGlow.addColorStop(0.6, "rgba(124, 58, 237, 0.05)");
  bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, 1280, 720);

  // Studio floor shadow & soft reflection
  const floorGrad = ctx.createLinearGradient(0, 560, 0, 720);
  floorGrad.addColorStop(0, "rgba(255,255,255,0.04)");
  floorGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 565, 1280, 155);

  const px = 380;
  const py = 115;
  const pw = 520;
  const ph = 425;
  const radius = 26;

  const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  // Floor mirrored fade
  ctx.save();
  ctx.globalAlpha = 0.16;
  drawRoundedRect(px, py + ph + 10, pw, 95, radius);
  const refGrad = ctx.createLinearGradient(0, py + ph + 10, 0, py + ph + 105);
  refGrad.addColorStop(0, "rgba(255,255,255,0.22)");
  refGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = refGrad;
  ctx.fill();
  ctx.restore();

  // Outer crystal acrylic bevel thickness
  drawRoundedRect(px - 6, py - 4, pw + 12, ph + 10, radius + 3);
  const edgeGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
  edgeGrad.addColorStop(0, "rgba(255,255,255,0.34)");
  edgeGrad.addColorStop(0.45, "rgba(180,215,240,0.16)");
  edgeGrad.addColorStop(1, "rgba(255,255,255,0.24)");
  ctx.fillStyle = edgeGrad;
  ctx.fill();

  // Main glossy black acrylic body
  drawRoundedRect(px, py, pw, ph, radius);
  const bodyGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
  bodyGrad.addColorStop(0, "#1c1f27");
  bodyGrad.addColorStop(0.35, "#0d0f14");
  bodyGrad.addColorStop(0.75, "#090a0e");
  bodyGrad.addColorStop(1, "#141720");
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Diagonal studio glass sheen
  ctx.save();
  drawRoundedRect(px, py, pw, ph, radius);
  ctx.clip();
  const sheen = ctx.createLinearGradient(px, py, px + pw * 0.85, py + ph * 0.75);
  sheen.addColorStop(0, "rgba(255,255,255,0.12)");
  sheen.addColorStop(0.42, "rgba(255,255,255,0.03)");
  sheen.addColorStop(0.46, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();

  // Subtle brushed aluminum standoffs in 4 corners
  const pins = [
    [px + 30, py + 30],
    [px + pw - 30, py + 30],
    [px + 30, py + ph - 30],
    [px + pw - 30, py + ph - 30],
  ];
  for (const [cx, cy] of pins) {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    const pinGrad = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 8);
    pinGrad.addColorStop(0, "#e2e8f0");
    pinGrad.addColorStop(0.6, "#64748b");
    pinGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = pinGrad;
    ctx.fill();
  }

  return loadImageElement(c.toDataURL("image/png"));
}

export function DtfUvUploaderStudio({
  accentHex = "#e11d74",
  glowRgba = "rgba(225, 29, 116, 0.45)",
}: {
  accentHex?: string;
  glowRgba?: string;
}) {
  const [productId, setProductId] = useState<UvProductId>("termo");
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("Logo de muestra ADBA");
  const [scalePct, setScalePct] = useState(100);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [uvGloss, setUvGloss] = useState(true);
  const [removeWhiteBg, setRemoveWhiteBg] = useState(true);
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [bgThreshold, setBgThreshold] = useState(34);
  const [detectedWhiteBg, setDetectedWhiteBg] = useState(false);
  const [dragging, setDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const processedLogoCacheRef = useRef<{
    key: string;
    result: ProcessedLogo;
  } | null>(null);

  const product = UV_PRODUCTS[productId];
  const activeLogoSrc = uploadedUrl || "/images/adba-logo.png";

  useEffect(() => {
    return () => {
      if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    };
  }, [uploadedUrl]);

  // Real-time Canvas Compositing (Cached ProcessedLogo + rAF Throttle)
  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    async function draw() {
      const canvas = canvasRef.current;
      if (!canvas) return;

      try {
        const cacheKey = product.image ?? "__acrylic_plaque__";
        let prodImg = imageCacheRef.current[cacheKey];
        if (!prodImg) {
          prodImg = product.image
            ? await loadImageElement(product.image)
            : await createAcrylicPlaqueImage();
          imageCacheRef.current[cacheKey] = prodImg;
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
          renderRigidUvComposite({
            targetCanvas: canvas,
            productImg: prodImg,
            logo: processed,
            centerXNorm: product.centerX + offsetX / 100,
            centerYNorm: product.centerY + offsetY / 100,
            maxWidthNorm: product.maxW,
            maxHeightNorm: product.maxH,
            scale: scalePct / 100,
            surfaceType: product.surfaceType,
            uvGloss,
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
    product,
    activeLogoSrc,
    scalePct,
    offsetX,
    offsetY,
    uvGloss,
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
    setScalePct(100);
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleReset = () => {
    if (uploadedUrl) {
      delete imageCacheRef.current[uploadedUrl];
      URL.revokeObjectURL(uploadedUrl);
    }
    setUploadedUrl(null);
    setFileName("Logo de muestra ADBA");
    setScalePct(100);
    setOffsetX(0);
    setOffsetY(0);
    setRemoveWhiteBg(true);
    setBgThreshold(34);
  };

  const handleSelectProduct = (id: UvProductId) => {
    setProductId(id);
    setScalePct(100);
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleDownloadPreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const filename = `adba-dtf-uv-${productId}.png`;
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
    const msg = `Hola ADBA ad [DTF UV] Probé mi diseño (${fileName}) sobre ${product.label} y quiero cotizarlo.`;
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
            Simulador Realista DTF UV · Curvatura + Fondo Transparente Automático
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Prueba tu logotipo en 5 artículos rígidos.
          </h2>
        </div>
        <span className="text-xs text-white/60">
          Si tu logo trae fondo blanco, lo volvemos transparente al instante
        </span>
      </div>

      <div
        style={{ "--card-glow": glowRgba } as React.CSSProperties}
        className="apple-glass grid gap-6 rounded-[30px] p-5 lg:grid-cols-12 lg:p-6"
      >
        {/* LEFT: REAL CANVAS RENDERED RIGID PRODUCT */}
        <div className="lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-black/55 p-1.5 backdrop-blur-xl">
              {(["termo", "taza", "vaso", "pluma", "acrilico"] as const).map(
                (id) => {
                  const active = productId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectProduct(id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-white text-black shadow-md"
                          : "text-white/75 hover:text-white"
                      }`}
                    >
                      {UV_PRODUCTS[id].label}
                    </button>
                  );
                }
              )}
            </div>
            <span className="text-xs text-white/60">{product.subtitle}</span>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] border border-white/15 bg-black">
            <canvas
              ref={canvasRef}
              className="h-full w-full object-cover"
            />
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/18 bg-black/75 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
              {product.label} · Adaptación de superficie {uvGloss ? "+ Relieve UV 3D" : ""}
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

        {/* RIGHT: UPLOAD + AUTO-TRANSPARENCY + REALISTIC POSITION CONTROLS */}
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
                Sube tu logotipo o imagen (PNG o JPG)
              </p>
              <p className="mt-1 truncate text-xs text-white/60">
                Archivo activo: <span className="text-white/95">{fileName}</span>
              </p>
            </div>

            {/* White Background Removal Controls */}
            <div className="rounded-2xl border border-white/12 bg-black/45 p-3.5">
              <div className="flex items-center justify-between gap-2">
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

                <button
                  type="button"
                  onClick={() => setUvGloss((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-white/15"
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: accentHex }} />
                  <span>{uvGloss ? "Relieve UV 3D" : "Mate"}</span>
                </button>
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

            {/* Size & Placement Sliders */}
            <div className="space-y-3 rounded-2xl border border-white/12 bg-black/45 p-3.5">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-white/75">Tamaño del logo</span>
                  <span className="font-semibold text-white">{scalePct}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Tamaño del logo"
                  min={45}
                  max={140}
                  value={scalePct}
                  onChange={(e) => setScalePct(Number(e.target.value))}
                  className="adba-slider w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/70">Horizontal</span>
                    <span className="text-white">{offsetX > 0 ? `+${offsetX}` : offsetX}</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Posición horizontal del logo"
                    min={-10}
                    max={10}
                    step={0.5}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="adba-slider w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/70">Vertical</span>
                    <span className="text-white">{offsetY > 0 ? `+${offsetY}` : offsetY}</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Posición vertical del logo"
                    min={-12}
                    max={12}
                    step={0.5}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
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
                <span>Cotizar {product.label}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
