import type { Transition, Variants } from "framer-motion";

/** One easing curve and a few durations for the whole product */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const DURATION = { fast: 0.15, base: 0.25, slow: 0.4 } as const;

export const ease = (duration: number = DURATION.base): Transition => ({ duration, ease: EASE });

/** Moving layout pieces: sidebar width, active pills */
export const SPRING: Transition = { type: "spring", stiffness: 500, damping: 38 };

/** Page and section entrance: a short fade with a small rise */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: ease(DURATION.slow) },
};

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

/** Panels that slide in from the edge (mobile menu) */
export const slideIn = {
  initial: { x: -24, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -24, opacity: 0 },
  transition: ease(),
} as const;

export const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: ease(DURATION.fast),
} as const;
