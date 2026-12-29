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
  /** Optional multiplier for subtle in-place 3D hover tilt (default 1). */
  tiltIntensity?: number;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Clean Glass Parallax Card:
 * - Zero magnetic/proximity pull (neighboring cards NEVER shift toward each other or crowd the grid).
 * - Subtle in-place 3D tilt strictly while hovering directly inside the card (zero X/Y drift, zero scale expansion).
 * - Gentle GPU-accelerated scroll depth parallax.
 */
export function ParallaxCard({
  children,
  className = "",
  distance = 16,
  tiltIntensity = 1,
}: ParallaxCardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion() ?? false;

  // Gentle scroll parallax on outer wrapper
  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start end", "end start"],
  });
  const rawScrollY = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const scrollY = useSpring(rawScrollY, { stiffness: 120, damping: 28, mass: 0.35 });

  // Strict in-place 3D hover tilt (only fires when pointer is inside THIS card; zero lateral shift)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const springCfg = { stiffness: 220, damping: 26, mass: 0.4 };
  const rotateX = useSpring(rawRotateX, springCfg);
  const rotateY = useSpring(rawRotateY, springCfg);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);

    const sizeScale = rect.width > 640 ? 0.32 : rect.width > 460 ? 0.6 : 1;
    const maxDeg = 3.5 * sizeScale * tiltIntensity;

    rawRotateY.set(nx * maxDeg);
    rawRotateX.set(-ny * maxDeg);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={outerRef}
      style={{ y: scrollY }}
      className={`will-change-transform ${className}`}
    >
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transformPerspective: 1000,
          rotateX,
          rotateY,
        }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
