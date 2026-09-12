/** Shared Framer Motion presets — smooth, subtle, consistent. */

export const easeSmooth = [0.25, 0.1, 0.25, 1];

export const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.28, ease: easeSmooth },
};

export const pageTransitionReduced = {
  initial: { opacity: 1, y: 0 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 1, y: 0 },
  transition: { duration: 0 },
};

export const staggerContainer = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.06, delayChildren: 0.03 },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: easeSmooth },
  },
};

export const staggerItemReduced = {
  initial: { opacity: 1, y: 0 },
  animate: { opacity: 1, y: 0 },
};

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: easeSmooth },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.32, ease: easeSmooth },
};

export const fadeInView = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45, ease: easeSmooth },
};

export const fadeInViewReduced = {
  initial: { opacity: 1, y: 0 },
  whileInView: { opacity: 1, y: 0 },
};

export const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 },
};

export const modalPanel = {
  initial: { opacity: 0, scale: 0.98, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98, y: 8 },
  transition: { duration: 0.28, ease: easeSmooth },
};

export const hoverLift = {
  whileHover: { y: -2, transition: { duration: 0.18 } },
  whileTap: { scale: 0.99 },
};

export function pickTransition(reduced, full, reducedVariant) {
  return reduced ? reducedVariant : full;
}
