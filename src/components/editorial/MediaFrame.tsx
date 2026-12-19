"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { curtain, curtainMedia } from "@/lib/editorial-motion";

export interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  ratio?: string;
  parallax?: number;
  tint?: string;
  caption?: string;
  priority?: boolean;
  children?: React.ReactNode;
}

export function MediaFrame({
  src,
  alt,
  className = "",
  ratio = "16 / 10",
  parallax = 8,
  tint = "linear-gradient(155deg, rgba(86,180,233,0.28), rgba(225,29,116,0.22))",
  caption,
  priority = false,
  children,
}: MediaFrameProps) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const raw = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${parallax}%`, `${parallax}%`]
  );
  const y = useSpring(raw, { stiffness: 110, damping: 30, mass: 0.4 });

  return (
    <motion.figure
      ref={ref}
      className={`group relative isolate overflow-hidden bg-black ${className}`}
      style={{ aspectRatio: ratio }}
      variants={curtain(reduce)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-8% 0px -8% 0px" }}
    >
      <motion.div
        className="absolute inset-x-0 -inset-y-[12%]"
        style={reduce ? undefined : { y }}
        variants={curtainMedia(reduce)}
      >
        <img
          src={src}
          alt={alt}
          width={1200}
          height={750}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover saturate-[1.04] transition-[transform,filter] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.07] group-hover:saturate-[1.22] group-focus-within:scale-[1.07]"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 mix-blend-color transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-0 group-focus-within:opacity-0"
        style={{ backgroundImage: tint }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-full"
      />

      {caption ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
          />
          <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 p-4 text-[11px] font-medium uppercase tracking-[0.16em] text-white/0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:text-white/95 group-focus-within:translate-y-0 group-focus-within:text-white/95">
            {caption}
          </figcaption>
        </>
      ) : null}

      {children}
    </motion.figure>
  );
}
