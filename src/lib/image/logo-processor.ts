/* ============================================================
   ADBA REALISTIC CANVAS MOCKUP & LOGO TRANSPARENCY ENGINE
   1. Remoción inteligente de fondo blanco/claro (aun en PNG/JPG)
      con suavizado anti-alias y recorte automático (auto-crop).
   2. Adaptación cilíndrica real (slice warp) + sombreado de luz
      de estudio para rígidos DTF UV (Termo, Taza, Vaso, Pluma, Libreta).
   3. Integración real con pliegues y textura de algodón para
      playeras DTF Textil (desplazamiento + mapa de luminancia).
   ============================================================ */

export interface ProcessedLogo {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  hadLightBackground: boolean;
}

/**
 * Loads an image URL (local public path or blob URL) into an HTMLImageElement.
 */
export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Detects whether a loaded image has an opaque light/white background,
 * removes it smoothly (including enclosed holes inside letters like a, d, b, o)
 * when `removeWhiteBg` is enabled, and auto-crops empty transparent borders.
 */
export function processUploadedLogo(
  img: HTMLImageElement,
  options: {
    removeWhiteBg: boolean;
    threshold?: number; // 0..100, default 32
  }
): ProcessedLogo {
  const maxDim = 900;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 512) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 512) * scale));

  const work = document.createElement("canvas");
  work.width = w;
  work.height = h;
  const ctx = work.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { canvas: work, width: w, height: h, hadLightBackground: false };
  }

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample border pixels to detect if image has an opaque light background
  let borderCount = 0;
  let opaqueLightBorder = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;

  const samplePixel = (x: number, y: number) => {
    const idx = (y * w + x) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];
    borderCount++;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    if (a > 210 && luma > 215 && sat < 35) {
      opaqueLightBorder++;
      sumR += r;
      sumG += g;
      sumB += b;
    }
  };

  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));
  for (let x = 0; x < w; x += stepX) {
    samplePixel(x, 0);
    samplePixel(x, h - 1);
  }
  for (let y = 0; y < h; y += stepY) {
    samplePixel(0, y);
    samplePixel(w - 1, y);
  }

  const hadLightBackground =
    borderCount > 0 && opaqueLightBorder / borderCount > 0.35;

  if (options.removeWhiteBg) {
    const sensitivity = options.threshold ?? 34; // higher removes slightly grayer whites
    const bgR = opaqueLightBorder > 0 ? sumR / opaqueLightBorder : 255;
    const bgG = opaqueLightBorder > 0 ? sumG / opaqueLightBorder : 255;
    const bgB = opaqueLightBorder > 0 ? sumB / opaqueLightBorder : 255;

    // Tolerance radii in RGB color space
    const hardCut = 14 + sensitivity * 0.72; // fully transparent
    const softCut = hardCut + 34; // smooth anti-aliased edge feathering

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;

      // Color distance to detected light background (or pure white)
      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const distBg = Math.sqrt(dr * dr + dg * dg + db * db);

      const drW = 255 - r;
      const dgW = 255 - g;
      const dbW = 255 - b;
      const distWhite = Math.sqrt(drW * drW + dgW * dgW + dbW * dbW);

      const dist = hadLightBackground ? Math.min(distBg, distWhite) : distWhite;

      // Only key out low-saturation light pixels (keeps vibrant colors intact!)
      if (sat < 38 && dist < softCut) {
        if (dist <= hardCut) {
          data[i + 3] = 0;
        } else {
          const t = (dist - hardCut) / (softCut - hardCut);
          const smoothAlpha = Math.round(a * t * t);
          data[i + 3] = smoothAlpha;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  // Auto-crop transparent padding so logo placement & sizing are always tight & accurate
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  if (!found || maxX <= minX || maxY <= minY) {
    return { canvas: work, width: w, height: h, hadLightBackground };
  }

  const pad = 4;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
  const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

  const cropped = document.createElement("canvas");
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext("2d");
  if (cctx) {
    cctx.drawImage(work, cx, cy, cw, ch, 0, 0, cw, ch);
  }

  return {
    canvas: cropped,
    width: cw,
    height: ch,
    hadLightBackground,
  };
}

/**
 * Renders a rigid DTF UV product onto a canvas with true cylindrical/planar
 * perspective wrap, real underlying studio lighting modulation, and optional
 * 3D UV specular gloss relief.
 */
export function renderRigidUvComposite(params: {
  targetCanvas: HTMLCanvasElement;
  productImg: HTMLImageElement;
  logo: ProcessedLogo;
  centerXNorm: number; // 0..1
  centerYNorm: number; // 0..1
  maxWidthNorm: number; // 0..1
  maxHeightNorm: number; // 0..1
  scale: number; // 0.45..1.45
  surfaceType: "cylinder_vertical" | "cylinder_horizontal" | "flat_matte" | "glass";
  uvGloss: boolean;
}) {
  const {
    targetCanvas,
    productImg,
    logo,
    centerXNorm,
    centerYNorm,
    maxWidthNorm,
    maxHeightNorm,
    scale,
    surfaceType,
    uvGloss,
  } = params;

  const W = 1280;
  const H = 720;
  if (targetCanvas.width !== W) targetCanvas.width = W;
  if (targetCanvas.height !== H) targetCanvas.height = H;

  const ctx = targetCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  // 1. Draw full studio product base
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(productImg, 0, 0, W, H);

  // Compute fitted artwork dimensions respecting both width and height constraints
  const boxW = W * maxWidthNorm * scale;
  const boxH = H * maxHeightNorm * scale;
  const logoAspect = logo.width / Math.max(1, logo.height);
  let drawW = boxW;
  let drawH = drawW / logoAspect;
  if (drawH > boxH) {
    drawH = boxH;
    drawW = drawH * logoAspect;
  }

  const cx = W * centerXNorm;
  const cy = H * centerYNorm;

  // 2. Render warped artwork into an offscreen buffer sized to the target region
  const pad = 28;
  const bufW = Math.ceil(drawW + pad * 2);
  const bufH = Math.ceil(drawH + pad * 2);
  const bufX = Math.round(cx - bufW / 2);
  const bufY = Math.round(cy - bufH / 2);

  const artBuf = document.createElement("canvas");
  artBuf.width = bufW;
  artBuf.height = bufH;
  const actx = artBuf.getContext("2d", { willReadFrequently: true });
  if (!actx) return;

  // Subtle 3D UV relief thickness drop-shadow under ink
  if (uvGloss) {
    actx.save();
    actx.shadowColor = "rgba(0, 0, 0, 0.58)";
    actx.shadowBlur = 4;
    actx.shadowOffsetX = 1.5;
    actx.shadowOffsetY = 2.5;
  }

  if (surfaceType === "cylinder_vertical" || surfaceType === "glass") {
    // True vertical cylinder warp: foreshortens outer edges + gently curves vertical baseline
    const strips = Math.min(96, Math.max(36, Math.round(drawW / 3)));
    const arcHalfAngle = surfaceType === "glass" ? 0.56 : 0.62; // radians (~35 deg wrap)
    const curveLift = surfaceType === "glass" ? 6.5 : 8.5;

    let prevXNorm = -Math.sin(arcHalfAngle);
    const maxSpan = Math.sin(arcHalfAngle) * 2;

    for (let i = 0; i < strips; i++) {
      const u0 = i / strips;
      const u1 = (i + 1) / strips;
      const theta0 = (u0 - 0.5) * 2 * arcHalfAngle;
      const theta1 = (u1 - 0.5) * 2 * arcHalfAngle;

      const xNorm0 = Math.sin(theta0);
      const xNorm1 = Math.sin(theta1);
      const destX = pad + ((xNorm0 + Math.sin(arcHalfAngle)) / maxSpan) * drawW;
      const destW = Math.max(1, ((xNorm1 - prevXNorm) / maxSpan) * drawW + 0.6);
      prevXNorm = xNorm1;

      const midTheta = (theta0 + theta1) / 2;
      const yOffset = (1 - Math.cos(midTheta)) * curveLift;
      const sx = u0 * logo.width;
      const sw = Math.max(1, (u1 - u0) * logo.width);

      actx.drawImage(
        logo.canvas,
        sx,
        0,
        sw,
        logo.height,
        destX,
        pad + yOffset,
        destW,
        drawH
      );
    }
  } else if (surfaceType === "cylinder_horizontal") {
    // Horizontal cylinder warp (for aluminum pen barrel): subtle top/bottom foreshortening
    const strips = 36;
    const arcHalf = 0.52;
    const maxSpan = Math.sin(arcHalf) * 2;

    for (let i = 0; i < strips; i++) {
      const v0 = i / strips;
      const v1 = (i + 1) / strips;
      const t0 = (v0 - 0.5) * 2 * arcHalf;
      const t1 = (v1 - 0.5) * 2 * arcHalf;

      const destY = pad + ((Math.sin(t0) + Math.sin(arcHalf)) / maxSpan) * drawH;
      const destH = Math.max(
        1,
        ((Math.sin(t1) - Math.sin(t0)) / maxSpan) * drawH + 0.6
      );
      const sy = v0 * logo.height;
      const sh = Math.max(1, (v1 - v0) * logo.height);

      actx.drawImage(
        logo.canvas,
        0,
        sy,
        logo.width,
        sh,
        pad,
        destY,
        drawW,
        destH
      );
    }
  } else {
    // Flat matte surface (Curpiel notebook / acrylic plaque)
    actx.drawImage(logo.canvas, pad, pad, drawW, drawH);
  }

  if (uvGloss) {
    actx.restore();
  }

  // 3. Apply physically plausible studio lighting & surface integration to the warped artwork
  const artData = actx.getImageData(0, 0, bufW, bufH);
  const aPixels = artData.data;

  // Read underlying product pixels to borrow real surface illumination & grain
  const clampX = Math.max(0, Math.min(W - 1, bufX));
  const clampY = Math.max(0, Math.min(H - 1, bufY));
  const sampleW = Math.min(bufW, W - clampX);
  const sampleH = Math.min(bufH, H - clampY);
  const baseData = ctx.getImageData(clampX, clampY, sampleW, sampleH).data;

  // Measure mean surface luminance in the center to normalize lighting ratio
  let lumaSum = 0;
  let lumaCount = 0;
  for (let py = 0; py < sampleH; py += 4) {
    for (let px = 0; px < sampleW; px += 4) {
      const bIdx = (py * sampleW + px) * 4;
      const l = 0.299 * baseData[bIdx] + 0.587 * baseData[bIdx + 1] + 0.114 * baseData[bIdx + 2];
      lumaSum += l;
      lumaCount++;
    }
  }
  const avgBaseLuma = Math.max(18, lumaSum / Math.max(1, lumaCount));

  for (let y = 0; y < sampleH; y++) {
    const ny = (y - pad) / Math.max(1, drawH); // 0..1
    for (let x = 0; x < sampleW; x++) {
      const idx = (y * bufW + x) * 4;
      const alpha = aPixels[idx + 3];
      if (alpha === 0) continue;

      const nx = (x - pad) / Math.max(1, drawW); // 0..1
      const bIdx = (y * sampleW + x) * 4;
      const baseLuma =
        0.299 * baseData[bIdx] + 0.587 * baseData[bIdx + 1] + 0.114 * baseData[bIdx + 2];

      // Subtle cylindrical lighting falloff + studio rim light
      let shade = 1.0;
      let specular = 0;

      if (surfaceType === "cylinder_vertical") {
        const edgeDist = Math.abs(nx - 0.5) * 2; // 0 center, 1 edge
        shade = 1.04 - edgeDist * edgeDist * 0.34;
        // Soft vertical studio highlight band on left-center (matches studio key light)
        const hl = Math.exp(-Math.pow((nx - 0.28) / 0.16, 2));
        specular = uvGloss ? hl * 36 : hl * 12;
      } else if (surfaceType === "glass") {
        const edgeDist = Math.abs(nx - 0.5) * 2;
        shade = 1.02 - edgeDist * edgeDist * 0.22;
        const hl = Math.exp(-Math.pow((nx - 0.24) / 0.14, 2));
        specular = uvGloss ? hl * 46 : hl * 18;
      } else if (surfaceType === "cylinder_horizontal") {
        const edgeDist = Math.abs(ny - 0.5) * 2;
        shade = 1.05 - edgeDist * edgeDist * 0.38;
        const hl = Math.exp(-Math.pow((ny - 0.32) / 0.18, 2));
        specular = uvGloss ? hl * 40 : hl * 14;
      } else {
        // Flat matte curpiel: blend real subtle leather grain & overhead falloff
        const ratio = baseLuma / avgBaseLuma;
        shade = Math.max(0.76, Math.min(1.14, 0.88 + (ratio - 1) * 0.32));
        const diag = Math.exp(-Math.pow((nx + ny - 0.72) / 0.28, 2));
        specular = uvGloss ? diag * 26 : 0;
      }

      // Borrow subtle real lighting variation from underlying photo
      const surfaceRatio = Math.max(0.75, Math.min(1.22, baseLuma / avgBaseLuma));
      const finalShade = shade * (0.86 + surfaceRatio * 0.14);

      aPixels[idx] = Math.min(255, Math.max(0, aPixels[idx] * finalShade + specular));
      aPixels[idx + 1] = Math.min(255, Math.max(0, aPixels[idx + 1] * finalShade + specular));
      aPixels[idx + 2] = Math.min(255, Math.max(0, aPixels[idx + 2] * finalShade + specular));

      // Slightly blend alpha on glass for authentic translucent crystal feel
      if (surfaceType === "glass") {
        aPixels[idx + 3] = Math.round(alpha * 0.94);
      }
    }
  }

  actx.putImageData(artData, 0, 0);
  ctx.drawImage(artBuf, bufX, bufY);
}

/**
 * Renders a multi-color DTF Textil t-shirt with REAL cotton fold displacement
 * and real fabric shadow/highlight lighting integration!
 */
export function renderTextileComposite(params: {
  targetCanvas: HTMLCanvasElement;
  shirtImg: HTMLImageElement;
  tintHex: string | null;
  isLightShirt: boolean;
  logo: ProcessedLogo;
  centerXNorm: number; // 0..1
  centerYNorm: number; // 0..1
  scale: number; // 0.35..1.45
}) {
  const {
    targetCanvas,
    shirtImg,
    tintHex,
    isLightShirt,
    logo,
    centerXNorm,
    centerYNorm,
    scale,
  } = params;

  const W = 1280;
  const H = 720;
  if (targetCanvas.width !== W) targetCanvas.width = W;
  if (targetCanvas.height !== H) targetCanvas.height = H;

  const ctx = targetCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  // 1. Draw base cotton shirt
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(shirtImg, 0, 0, W, H);

  // 2. Apply realistic multiply tint for colored shirts (leaves #000000 backdrop pure black!)
  if (tintHex) {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = tintHex;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Compute target chest print box
  const maxBoxW = W * 0.195 * scale;
  const maxBoxH = H * 0.34 * scale;
  const logoAspect = logo.width / Math.max(1, logo.height);
  let drawW = maxBoxW;
  let drawH = drawW / logoAspect;
  if (drawH > maxBoxH) {
    drawH = maxBoxH;
    drawW = drawH * logoAspect;
  }

  const x0 = Math.round(W * centerXNorm - drawW / 2);
  const y0 = Math.round(H * centerYNorm - drawH / 2);
  const rw = Math.max(1, Math.round(drawW));
  const rh = Math.max(1, Math.round(drawH));

  // Render resized artwork into offscreen source buffer
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = rw;
  srcCanvas.height = rh;
  const sctx = srcCanvas.getContext("2d", { willReadFrequently: true });
  if (!sctx) return;
  sctx.drawImage(logo.canvas, 0, 0, rw, rh);
  const srcPixels = sctx.getImageData(0, 0, rw, rh).data;

  // Read real underlying cotton fabric pixels (folds, shadows, weave!)
  const clampX = Math.max(0, Math.min(W - rw, x0));
  const clampY = Math.max(0, Math.min(H - rh, y0));
  const shirtPatch = ctx.getImageData(clampX, clampY, rw, rh);
  const shirtPixels = shirtPatch.data;

  // Compute average fabric luminance across the print region
  let totalLuma = 0;
  let count = 0;
  for (let i = 0; i < shirtPixels.length; i += 16) {
    const l =
      0.299 * shirtPixels[i] +
      0.587 * shirtPixels[i + 1] +
      0.114 * shirtPixels[i + 2];
    if (l > 8) {
      totalLuma += l;
      count++;
    }
  }
  const meanLuma = Math.max(24, totalLuma / Math.max(1, count));

  // Build final fabric-integrated pixel patch (displacement + fold shading + soft matte DTF finish)
  const outPatch = ctx.createImageData(rw, rh);
  const out = outPatch.data;

  for (let y = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++) {
      const pIdx = (y * rw + x) * 4;
      const fabricR = shirtPixels[pIdx];
      const fabricG = shirtPixels[pIdx + 1];
      const fabricB = shirtPixels[pIdx + 2];
      const fabricLuma = 0.299 * fabricR + 0.587 * fabricG + 0.114 * fabricB;

      // Keep pure black background outside shirt untouched!
      if (fabricLuma < 8) {
        out[pIdx] = fabricR;
        out[pIdx + 1] = fabricG;
        out[pIdx + 2] = fabricB;
        out[pIdx + 3] = 255;
        continue;
      }

      // Compute fold displacement from real cotton wrinkle depth
      const foldDelta = (fabricLuma - meanLuma) / meanLuma; // -0.4..+0.4
      const dispX = Math.round(x + foldDelta * 4.5);
      const dispY = Math.round(y + foldDelta * 3.0);

      let lr = 0;
      let lg = 0;
      let lb = 0;
      let la = 0;

      if (dispX >= 0 && dispX < rw && dispY >= 0 && dispY < rh) {
        const sIdx = (dispY * rw + dispX) * 4;
        lr = srcPixels[sIdx];
        lg = srcPixels[sIdx + 1];
        lb = srcPixels[sIdx + 2];
        la = srcPixels[sIdx + 3];
      }

      if (la === 0) {
        out[pIdx] = fabricR;
        out[pIdx + 1] = fabricG;
        out[pIdx + 2] = fabricB;
        out[pIdx + 3] = 255;
        continue;
      }

      // Modulate DTF ink brightness by REAL shirt fold shadows/highlights
      const lightingFactor = Math.max(
        0.68,
        Math.min(1.16, 0.94 + foldDelta * (isLightShirt ? 0.85 : 0.72))
      );

      // Slight matte ink absorption (DTF polyamide feels soft, not neon plastic)
      const inkR = Math.min(255, Math.max(0, lr * lightingFactor));
      const inkG = Math.min(255, Math.max(0, lg * lightingFactor));
      const inkB = Math.min(255, Math.max(0, lb * lightingFactor));

      // Blend onto cotton fabric with subtle 94% DTF coverage so weave whispers through
      const aNorm = (la / 255) * 0.95;
      out[pIdx] = Math.round(inkR * aNorm + fabricR * (1 - aNorm));
      out[pIdx + 1] = Math.round(inkG * aNorm + fabricG * (1 - aNorm));
      out[pIdx + 2] = Math.round(inkB * aNorm + fabricB * (1 - aNorm));
      out[pIdx + 3] = 255;
    }
  }

  ctx.putImageData(outPatch, clampX, clampY);
}
