import type { Variants } from 'motion/react';
import {
  arrryEntranceTransition,
  arrryFastTransition,
  arrryTransition,
} from './transitions';

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: arrryTransition,
  },
};

export const fadeUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: arrryEntranceTransition,
  },
};

export const scaleInVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: arrryTransition,
  },
};

export function createSlideInVariants(
  direction: 'left' | 'right' | 'up' | 'down' = 'up',
  distance = 16,
): Variants {
  const offset =
    direction === 'left'
      ? { x: -distance, y: 0 }
      : direction === 'right'
        ? { x: distance, y: 0 }
        : direction === 'down'
          ? { x: 0, y: -distance }
          : { x: 0, y: distance };

  return {
    hidden: { opacity: 0, ...offset },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: arrryEntranceTransition,
    },
  };
}

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: arrryTransition,
  },
};

export const panelSwitchVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: arrryTransition,
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: arrryFastTransition,
  },
};
