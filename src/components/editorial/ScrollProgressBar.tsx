"use client";

import React from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

export function ScrollProgressBar() {
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left"
      style={{
        scaleX: reduce ? scrollYProgress : smooth,
        background:
          "linear-gradient(90deg, #56b4e9 0%, #7c3aed 35%, #e11d74 70%, #f58220 100%)",
      }}
    />
  );
}
