import type { Variants } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1] as const;

export const stagger = (reduce: boolean, each = 0.075, delay = 0.06): Variants => ({
  hidden: {},
  show: {
    transition: reduce
      ? { staggerChildren: 0, delayChildren: 0 }
      : { staggerChildren: each, delayChildren: delay },
  },
});

export const riseIn = (reduce: boolean, y = 24, duration = 0.85): Variants => ({
  hidden: reduce ? { opacity: 0 } : { opacity: 0, y },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: reduce ? 0.2 : duration, ease: EASE },
  },
});

export const curtain = (reduce: boolean, duration = 1.05): Variants => ({
  hidden: reduce ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" },
  show: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: reduce ? 0.2 : duration, ease: EASE },
  },
});

export const curtainMedia = (reduce: boolean, duration = 1.25): Variants => ({
  hidden: reduce ? {} : { scale: 1.22 },
  show: {
    scale: 1,
    transition: { duration: reduce ? 0.2 : duration, ease: EASE },
  },
});

export const letterIn = (reduce: boolean): Variants => ({
  hidden: reduce ? { opacity: 0 } : { opacity: 0, y: "0.5em", rotate: 3 },
  show: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { duration: reduce ? 0.2 : 0.65, ease: EASE },
  },
});

export const passthrough: Variants = { hidden: {}, show: {} };
