"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Box,
  Compass,
  Gift,
  Globe,
  Layers,
  Palette,
  Printer,
  Shirt,
  Sparkles,
  Wrench,
} from "lucide-react";

/* ============================================================
   APPLE INTERACTIVE 3D SQUIRCLE ICON (VisionOS / macOS Glossy 3D)
   - Paleta real extraída del logotipo ADBA ad (7 colores)
   - Inclinación 3D real reactiva al mouse (perspective + rotateX/Y)
   - Bisel inferior 3D, brillo especular superior y sombra cromática
   ============================================================ */

export type Icon3DVariant =
  | "sky_indigo"
  | "violet_magenta"
  | "crimson_magenta"
  | "orange_gold"
  | "green_sky"
  | "gold_amber"
  | "emerald_cyan"
  | "spectrum";

export type Icon3DName =
  | "globe"
  | "cube"
  | "shirt"
  | "printer"
  | "palette"
  | "gift"
  | "wrench"
  | "sparkles"
  | "compass"
  | "layers"
  | "book";

const VARIANT_STYLES: Record<
  Icon3DVariant,
  { bg: string; lip: string; glow: string }
> = {
  sky_indigo: {
    bg: "linear-gradient(145deg, #74c9f7 0%, #4a90e2 48%, #5b4b9e 100%)",
    lip: "#332a66",
    glow: "rgba(86, 180, 233, 0.45)",
  },
  violet_magenta: {
    bg: "linear-gradient(145deg, #9d5cff 0%, #7c3aed 45%, #e11d74 100%)",
    lip: "#751042",
    glow: "rgba(225, 29, 116, 0.45)",
  },
  crimson_magenta: {
    bg: "linear-gradient(145deg, #ff585d 0%, #e52521 50%, #c2185b 100%)",
    lip: "#7a0c2e",
    glow: "rgba(229, 37, 33, 0.45)",
  },
  orange_gold: {
    bg: "linear-gradient(145deg, #ffd857 0%, #f58220 55%, #d9461a 100%)",
    lip: "#8c3309",
    glow: "rgba(245, 130, 32, 0.48)",
  },
  green_sky: {
    bg: "linear-gradient(145deg, #98d86b 0%, #6bb34a 52%, #3b9fd1 100%)",
    lip: "#245940",
    glow: "rgba(107, 179, 74, 0.45)",
  },
  gold_amber: {
    bg: "linear-gradient(145deg, #ffe26a 0%, #f7c624 50%, #c48a1a 100%)",
    lip: "#7a5308",
    glow: "rgba(247, 198, 36, 0.46)",
  },
  emerald_cyan: {
    bg: "linear-gradient(145deg, #6ee7b7 0%, #22c55e 48%, #0284c7 100%)",
    lip: "#0f4c5c",
    glow: "rgba(56, 189, 248, 0.42)",
  },
  spectrum: {
    bg: "linear-gradient(135deg, #56b4e9 0%, #7c3aed 33%, #e11d74 68%, #f7c624 100%)",
    lip: "#4a1942",
    glow: "rgba(124, 58, 237, 0.48)",
  },
};

function renderGlyph(name: Icon3DName, cls: string) {
  switch (name) {
    case "globe":
      return <Globe className={cls} strokeWidth={2.1} />;
    case "cube":
      return <Box className={cls} strokeWidth={2.1} />;
    case "shirt":
      return <Shirt className={cls} strokeWidth={2.1} />;
    case "printer":
      return <Printer className={cls} strokeWidth={2.1} />;
    case "palette":
      return <Palette className={cls} strokeWidth={2.1} />;
    case "gift":
      return <Gift className={cls} strokeWidth={2.1} />;
    case "wrench":
      return <Wrench className={cls} strokeWidth={2.1} />;
    case "compass":
      return <Compass className={cls} strokeWidth={2.1} />;
    case "layers":
      return <Layers className={cls} strokeWidth={2.1} />;
    case "book":
      return <BookOpen className={cls} strokeWidth={2.1} />;
    default:
      return <Sparkles className={cls} strokeWidth={2.1} />;
  }
}

export function Icon3D({
  name,
  variant = "sky_indigo",
  size = "md",
}: {
  name: Icon3DName;
  variant?: Icon3DVariant;
  size?: "sm" | "md" | "lg";
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const style = VARIANT_STYLES[variant];

  const boxSize =
    size === "lg"
      ? "h-14 w-14 rounded-[20px]"
      : size === "sm"
        ? "h-9 w-9 rounded-[12px]"
        : "h-12 w-12 rounded-[16px]";

  const iconSize =
    size === "lg" ? "h-7 w-7" : size === "sm" ? "h-4 w-4" : "h-6 w-6";

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 24, ry: x * 24 });
  };

  return (
    <div
      style={{ perspective: "600px" }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="inline-flex shrink-0"
    >
      <motion.div
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        whileHover={{ scale: 1.09, y: -2 }}
        transition={{ type: "spring", stiffness: 280, damping: 18 }}
        className={`relative flex items-center justify-center text-white select-none ${boxSize}`}
        style={{
          background: style.bg,
          transformStyle: "preserve-3d",
          boxShadow: `0 4px 0 ${style.lip}, 0 14px 28px -6px ${style.glow}, inset 0 1.5px 1px rgba(255,255,255,0.55)`,
        }}
      >
        {/* Top Apple Specular Glass Reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-1 h-[44%] rounded-t-[13px] rounded-b-[40%] bg-gradient-to-b from-white/45 to-white/0"
        />
        {/* Floating 3D Foreground Glyph */}
        <span
          className="relative drop-shadow-[0_3px_5px_rgba(0,0,0,0.38)]"
          style={{ transform: "translateZ(14px)" }}
        >
          {renderGlyph(name, iconSize)}
        </span>
      </motion.div>
    </div>
  );
}
