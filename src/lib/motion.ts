import type { Transition } from "framer-motion";

/** Smooth deceleration curve tailored for crisp enterprise UI transitions. */
export const EASE_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TRANSITION_FAST: Transition = {
  duration: 0.16,
  ease: EASE_STANDARD,
};

export const TRANSITION_STANDARD: Transition = {
  duration: 0.2,
  ease: EASE_STANDARD,
};

export const SPRING_INDICATOR: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};
