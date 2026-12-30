"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

interface ParallaxCardProps {
  children: React.ReactNode;
  className?: string;
  /** Vertical scroll travel in pixels (positive drifts subtly upward on scroll, negative drifts slightly slower for layered depth). */
  distance?: number;
  /** Optional multiplier for Apple VisionOS in-place 3D hover tilt (default 1). */
  tiltIntensity?: number;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Apple VisionOS / Apple TV+ Spatial 3D Card Wrapper:
 * - Zero proximity pull: neighboring cards NEVER move toward each other or crowd the grid.
 * - True multi-plane Z-depth (`transform-style: preserve-3d`) so inner elements with `.as-z-mid`
 *   and `.as-z-front` physically separate in 3D space on direct hover, paired with a silky
 *   specular glass glare (`--gx`, `--gy`).
 * - Lightweight GPU scroll depth parallax (zero global window pointer listeners!).
 */
export function ParallaxCard({
  children,
  className = "",
  distance = 14,
  tiltIntensity = 1,
}: ParallaxCardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start end", "end start"],
  });
  const rawScrollY = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const scrollY = useSpring(rawScrollY, { stiffness: 120, damping: 28, mass: 0.35 });

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const springCfg = { stiffness: 210, damping: 24, mass: 0.42 };
  const rotateX = useSpring(rawRotateX, springCfg);
  const rotateY = useSpring(rawRotateY, springCfg);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    const nx = (px - 0.5) * 2;
    const ny = (py - 0.5) * 2;

    const sizeScale = rect.width > 640 ? 0.28 : rect.width > 460 ? 0.58 : 1;
    const maxDeg = 4.6 * sizeScale * tiltIntensity;

    rawRotateY.set(nx * maxDeg);
    rawRotateX.set(-ny * maxDeg);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--g-on", "1");
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    const el = stageRef.current;
    if (el) {
      el.style.setProperty("--g-on", "0");
    }
  };

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div ref={outerRef} style={{ y: scrollY }} className={className}>
      <motion.div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transformPerspective: 1050,
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="as-vision-stage relative h-full w-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
