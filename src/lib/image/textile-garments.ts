/* ============================================================
   STUDIO TEXTILE GARMENT & PROMO GENERATOR (PURE #000000 STUDIO)
   Genera bases realistas con textura de tela, costuras y pliegues
   para: Gorra, Mandil, Sudadera (Hoodie) y Tote Bag (Bolsa)
   en modo Claro (para teñir en 7 colores) y Negro Mate.
   ============================================================ */

import { loadImageElement } from "@/lib/image/logo-processor";

export type TextileGarmentId =
  | "playera"
  | "gorra"
  | "mandil"
  | "sudadera"
  | "totebag";

function applyCottonGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  strength: number
) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] < 10 && d[i + 1] < 10 && d[i + 2] < 10) continue;
    const n = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * strength;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Generates a high-DPI 1280x720 studio garment image on pure #000000 black
 * (so `multiply` color tinting keeps the backdrop 100% jet black and preserves folds!).
 */
export function createStudioGarmentImage(
  garment: Exclude<TextileGarmentId, "playera">,
  variant: "white" | "black"
): Promise<HTMLImageElement> {
  const W = 1280;
  const H = 720;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, W, H);

  const light = variant === "white";
  const cHi = light ? "#f7f7f9" : "#3a3d45";
  const cMid = light ? "#e3e5ea" : "#22242a";
  const cShadow = light ? "#bfc4ce" : "#121317";
  const cDeep = light ? "#9ca3af" : "#0b0c0f";
  const seamColor = light ? "rgba(90,98,112,0.38)" : "rgba(255,255,255,0.14)";

  if (garment === "gorra") {
    // 1. Crown dome (baseball / trucker cap centered)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(410, 415);
    ctx.bezierCurveTo(400, 210, 505, 130, 640, 130);
    ctx.bezierCurveTo(775, 130, 880, 210, 870, 415);
    ctx.closePath();

    const crownGrad = ctx.createRadialGradient(585, 250, 30, 640, 290, 275);
    crownGrad.addColorStop(0, cHi);
    crownGrad.addColorStop(0.58, cMid);
    crownGrad.addColorStop(0.88, cShadow);
    crownGrad.addColorStop(1, cDeep);
    ctx.fillStyle = crownGrad;
    ctx.fill();

    // Subtle panel folds & shading on crown
    ctx.clip();
    const foldLeft = ctx.createLinearGradient(440, 0, 540, 0);
    foldLeft.addColorStop(0, "rgba(0,0,0,0.22)");
    foldLeft.addColorStop(0.5, "rgba(255,255,255,0.08)");
    foldLeft.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = foldLeft;
    ctx.fillRect(400, 120, 150, 320);

    const foldRight = ctx.createLinearGradient(740, 0, 875, 0);
    foldRight.addColorStop(0, "rgba(0,0,0,0)");
    foldRight.addColorStop(0.55, "rgba(0,0,0,0.12)");
    foldRight.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = foldRight;
    ctx.fillRect(740, 120, 150, 320);

    // Panel stitching lines
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(640, 135);
    ctx.bezierCurveTo(560, 220, 535, 315, 530, 410);
    ctx.moveTo(640, 135);
    ctx.bezierCurveTo(720, 220, 745, 315, 750, 410);
    ctx.stroke();
    ctx.restore();

    // Top button
    ctx.beginPath();
    ctx.ellipse(640, 128, 22, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = cShadow;
    ctx.fill();

    // Curved visor brim
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(410, 410);
    ctx.quadraticCurveTo(640, 368, 870, 410);
    ctx.bezierCurveTo(925, 455, 920, 520, 865, 540);
    ctx.quadraticCurveTo(640, 495, 415, 540);
    ctx.bezierCurveTo(360, 520, 355, 455, 410, 410);
    ctx.closePath();

    const brimGrad = ctx.createLinearGradient(640, 375, 640, 545);
    brimGrad.addColorStop(0, cShadow);
    brimGrad.addColorStop(0.32, cHi);
    brimGrad.addColorStop(0.78, cMid);
    brimGrad.addColorStop(1, cDeep);
    ctx.fillStyle = brimGrad;
    ctx.fill();

    // Brim curved stitch arcs
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    for (const dy of [18, 34, 50]) {
      ctx.beginPath();
      ctx.moveTo(405, 425 + dy * 0.7);
      ctx.quadraticCurveTo(640, 385 + dy, 875, 425 + dy * 0.7);
      ctx.stroke();
    }
    ctx.restore();
  } else if (garment === "mandil") {
    // Neck strap
    ctx.save();
    ctx.strokeStyle = cShadow;
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(525, 175);
    ctx.bezierCurveTo(520, 55, 760, 55, 755, 175);
    ctx.stroke();
    ctx.strokeStyle = cMid;
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.restore();

    // Waist ties left & right
    ctx.save();
    ctx.strokeStyle = cShadow;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(435, 395);
    ctx.quadraticCurveTo(355, 420, 330, 495);
    ctx.moveTo(845, 395);
    ctx.quadraticCurveTo(925, 420, 950, 495);
    ctx.stroke();
    ctx.restore();

    // Apron body (bib + wide lower skirt)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(510, 170);
    ctx.lineTo(770, 170);
    ctx.bezierCurveTo(775, 290, 815, 355, 855, 390);
    ctx.lineTo(865, 655);
    ctx.quadraticCurveTo(640, 672, 415, 655);
    ctx.lineTo(425, 390);
    ctx.bezierCurveTo(465, 355, 505, 290, 510, 170);
    ctx.closePath();

    const apronGrad = ctx.createLinearGradient(420, 170, 860, 660);
    apronGrad.addColorStop(0, cMid);
    apronGrad.addColorStop(0.35, cHi);
    apronGrad.addColorStop(0.75, cMid);
    apronGrad.addColorStop(1, cShadow);
    ctx.fillStyle = apronGrad;
    ctx.fill();

    // Realistic vertical cloth drape folds
    ctx.clip();
    const foldXs = [480, 565, 715, 795];
    for (const fx of foldXs) {
      const fg = ctx.createLinearGradient(fx - 35, 0, fx + 35, 0);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.45, "rgba(0,0,0,0.11)");
      fg.addColorStop(0.65, "rgba(255,255,255,0.08)");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.fillRect(fx - 35, 165, 70, 510);
    }

    // Center front pocket with stitching
    ctx.fillStyle = light ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.03)";
    ctx.fillRect(505, 455, 270, 130);
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(505, 455, 270, 130);
    ctx.beginPath();
    ctx.moveTo(640, 455);
    ctx.lineTo(640, 585);
    ctx.stroke();
    ctx.restore();
  } else if (garment === "sudadera") {
    // Hoodie silhouette (hood + sleeves + torso + ribbed hem + kangaroo pocket)
    ctx.save();
    // Hood
    ctx.beginPath();
    ctx.moveTo(540, 130);
    ctx.bezierCurveTo(540, 52, 740, 52, 740, 130);
    ctx.quadraticCurveTo(640, 175, 540, 130);
    ctx.fillStyle = cShadow;
    ctx.fill();

    // Main body + sleeves
    ctx.beginPath();
    ctx.moveTo(540, 128);
    ctx.lineTo(445, 162);
    ctx.lineTo(350, 395);
    ctx.lineTo(418, 422);
    ctx.lineTo(472, 275);
    ctx.lineTo(468, 632);
    ctx.quadraticCurveTo(640, 646, 812, 632);
    ctx.lineTo(808, 275);
    ctx.lineTo(862, 422);
    ctx.lineTo(930, 395);
    ctx.lineTo(835, 162);
    ctx.lineTo(740, 128);
    ctx.quadraticCurveTo(640, 175, 540, 128);
    ctx.closePath();

    const bodyGrad = ctx.createRadialGradient(610, 290, 40, 640, 370, 340);
    bodyGrad.addColorStop(0, cHi);
    bodyGrad.addColorStop(0.55, cMid);
    bodyGrad.addColorStop(0.9, cShadow);
    bodyGrad.addColorStop(1, cDeep);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.clip();
    // Soft vertical fleece folds
    for (const fx of [515, 610, 720, 775]) {
      const fg = ctx.createLinearGradient(fx - 28, 0, fx + 28, 0);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.5, "rgba(0,0,0,0.12)");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.fillRect(fx - 28, 120, 56, 530);
    }

    // Ribbed bottom waistband
    ctx.fillStyle = light ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.28)";
    ctx.fillRect(465, 592, 350, 54);

    // Kangaroo pocket
    ctx.beginPath();
    ctx.moveTo(525, 458);
    ctx.lineTo(755, 458);
    ctx.lineTo(785, 565);
    ctx.lineTo(495, 565);
    ctx.closePath();
    ctx.fillStyle = light ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.03)";
    ctx.fill();
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();

    // Drawstrings
    ctx.setLineDash([]);
    ctx.strokeStyle = light ? "#cbd5e1" : "#52525b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(612, 160);
    ctx.quadraticCurveTo(605, 225, 610, 265);
    ctx.moveTo(668, 160);
    ctx.quadraticCurveTo(675, 225, 670, 265);
    ctx.stroke();
    ctx.restore();
  } else {
    // TOTE BAG (Bolsa promocional de manta / loneta)
    // Dual cotton straps
    ctx.save();
    ctx.strokeStyle = cShadow;
    ctx.lineWidth = 26;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(545, 255);
    ctx.bezierCurveTo(545, 70, 735, 70, 735, 255);
    ctx.stroke();
    ctx.strokeStyle = cHi;
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.restore();

    // Bag canvas body
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(455, 240);
    ctx.lineTo(825, 240);
    ctx.lineTo(838, 635);
    ctx.quadraticCurveTo(640, 650, 442, 635);
    ctx.closePath();

    const bagGrad = ctx.createLinearGradient(450, 240, 835, 640);
    bagGrad.addColorStop(0, cMid);
    bagGrad.addColorStop(0.32, cHi);
    bagGrad.addColorStop(0.75, cMid);
    bagGrad.addColorStop(1, cShadow);
    ctx.fillStyle = bagGrad;
    ctx.fill();

    ctx.clip();
    // Subtle heavy canvas creases
    for (const fx of [510, 620, 745]) {
      const fg = ctx.createLinearGradient(fx - 35, 0, fx + 35, 0);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.5, "rgba(0,0,0,0.11)");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.fillRect(fx - 35, 240, 70, 410);
    }

    // Top stitched hem
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(455, 272);
    ctx.lineTo(825, 272);
    ctx.stroke();
    ctx.restore();
  }

  applyCottonGrain(ctx, W, H, light ? 8 : 6);
  return loadImageElement(c.toDataURL("image/png"));
}
