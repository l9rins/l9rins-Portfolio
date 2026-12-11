/**
 * framer-motion mirror of app/motion.css. Keep the two in sync.
 * Durations are in seconds (framer's unit).
 */
export const duration = {
  stagger: 0.04,
  micro: 0.08,
  quick: 0.15,
  fast: 0.25,
  medium: 0.35,
  slow: 0.4,
  verySlow: 0.5,
} as const;

export const ease = {
  smoothOut: [0.22, 1, 0.36, 1] as [number, number, number, number],
  inOut: "easeInOut" as const,
};

/** Springs for things that follow the pointer or move between positions. */
export const spring = {
  /** Sliding highlights (nav pill, filter pill, command menu selection). */
  slide: { type: "spring" as const, stiffness: 520, damping: 40, mass: 0.8 },
  /** Small tactile press. */
  press: { type: "spring" as const, stiffness: 600, damping: 32 },
};

/** Standard surface open/close (modal, command menu, overlays). */
export const surface = {
  initial: { opacity: 0, scale: 0.96, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: duration.fast, ease: ease.smoothOut } },
  exit: { opacity: 0, scale: 0.98, y: 4, transition: { duration: duration.quick, ease: ease.smoothOut } },
};

export const backdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: duration.fast } },
  exit: { opacity: 0, transition: { duration: duration.quick } },
};

export const tap = { scale: 0.97 };
