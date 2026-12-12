import type { Transition, Variants } from 'motion/react';
import { tokens } from '@/config/tokens';

export const arrryTransition: Transition = {
  duration: tokens.motion.duration.standard,
  ease: [...tokens.motion.ease.standard],
};

export const arrryEntranceTransition: Transition = {
  duration: tokens.motion.duration.entrance,
  ease: [...tokens.motion.ease.standard],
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
