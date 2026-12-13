import type { Transition, Variants } from 'motion/react';

export const reducedMotionConfig = {
  reducedMotion: 'user' as const,
};

export const instantTransition: Transition = {
  duration: 0.01,
};

export function resolveTransition(
  transition: Transition,
  prefersReducedMotion: boolean | null,
): Transition {
  return prefersReducedMotion ? instantTransition : transition;
}

export function resolveVariants(
  variants: Variants,
  prefersReducedMotion: boolean | null,
): Variants {
  if (!prefersReducedMotion) return variants;

  return {
    hidden: { opacity: 1 },
    visible: { opacity: 1, transition: instantTransition },
    initial: { opacity: 1 },
    animate: { opacity: 1, transition: instantTransition },
    exit: { opacity: 1, transition: instantTransition },
  };
}
