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

interface FloatingStudioArtifactProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  label?: string;
  className?: string;
  /** Scroll parallax vertical drift in pixels */
  travel?: number;
}

/**
 * Lightweight 60fps photorealistic 3D studio product showcase:
 * - Zero WebGL overhead: uses compact transparent WebP studio renders (24-75 KB, lazy loaded).
 * - Smooth GPU scroll parallax + subtle in-place 3D VisionOS tilt on pointer hover.
 */
export function FloatingStudioArtifact({
  src,
  alt,
  width,
  height,
  label,
  className = "",
  travel = 22,
}: FloatingStudioArtifactProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [travel, -travel]);
  const rawRot = useTransform(scrollYProgress, [0, 1], [-4, 4]);
  const y = useSpring(rawY, { stiffness: 110, damping: 26, mass: 0.4 });
  const scrollRotate = useSpring(rawRot, { stiffness: 110, damping: 26, mass: 0.4 });

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const springRx = useSpring(rx, { stiffness: 180, damping: 22 });
  const springRy = useSpring(ry, { stiffness: 180, damping: 22 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    ry.set(nx * 10);
    rx.set(-ny * 8);
  };

  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={reduce ? undefined : { y, rotate: scrollRotate }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`group relative flex flex-col items-center select-none ${className}`}
    >
      {/* Soft grounded studio rim aura behind the 3D render */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-[#7dd3fc]/10 blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-70"
      />

      <motion.div
        style={
          reduce
            ? undefined
            : {
                transformPerspective: 900,
                rotateX: springRx,
                rotateY: springRy,
                transformStyle: "preserve-3d",
              }
        }
        className="relative"
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className="as-artifact-float relative z-10 h-auto w-full object-contain drop-shadow-[0_24px_34px_rgba(3,8,16,0.85)]"
        />
      </motion.div>

      {/* Subtle glass studio shadow disc beneath object */}
      <div
        aria-hidden="true"
        className="mt-1 h-3 w-3/5 rounded-full bg-black/55 blur-md"
      />

      {label ? (
        <span className="font-mono-tech mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#c8e0f8]/15 bg-[#121c2b]/65 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#9aa9bc]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7dd3fc]" aria-hidden="true" />
          {label}
        </span>
      ) : null}
    </motion.div>
  );
}
