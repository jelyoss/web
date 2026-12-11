"use client";

import { useReducedMotion, type Transition } from "framer-motion";

/**
 * Tactile Spring Physics presets (DesignBookmark Motion system)
 * All animations animate GPU-composited transform & opacity only to protect 3D Canvas 60fps.
 */
export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 30,
  mass: 0.78,
};

export const SPRING_BOUNCY: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 20,
  mass: 0.88,
};

export const SPRING_RUBBER: Transition = {
  type: "spring",
  stiffness: 310,
  damping: 18,
  mass: 0.85,
};

export const SPRING_GENTLE: Transition = {
  type: "spring",
  stiffness: 210,
  damping: 26,
  mass: 1.0,
};

export const SPRING_MORPH: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 32,
  mass: 0.92,
};

export const SPRING_TACTILE: Transition = {
  type: "spring",
  stiffness: 480,
  damping: 26,
  mass: 0.65,
};

export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const REDUCED_TRANSITION: Transition = {
  duration: 0.16,
  ease: "linear",
};

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.2,
} as const;

export function getSafeTransition(
  preset: Transition,
  reduced: boolean | null
): Transition {
  return reduced ? REDUCED_TRANSITION : preset;
}

export function useTactileMotion() {
  const reduced = Boolean(useReducedMotion());
  return {
    reduced,
    snappy: reduced ? REDUCED_TRANSITION : SPRING_SNAPPY,
    bouncy: reduced ? REDUCED_TRANSITION : SPRING_BOUNCY,
    rubber: reduced ? REDUCED_TRANSITION : SPRING_RUBBER,
    gentle: reduced ? REDUCED_TRANSITION : SPRING_GENTLE,
    morph: reduced ? REDUCED_TRANSITION : SPRING_MORPH,
    tactile: reduced ? REDUCED_TRANSITION : SPRING_TACTILE,
  };
}
