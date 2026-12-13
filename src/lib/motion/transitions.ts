import type { Transition } from 'motion/react';
import { tokens } from '@/config/tokens';

export const motionDurations = tokens.motion.duration;

export const motionEasings = tokens.motion.ease;

export const arrryFastTransition: Transition = {
  duration: motionDurations.fast,
  ease: [...motionEasings.standard],
};

export const arrryTransition: Transition = {
  duration: motionDurations.standard,
  ease: [...motionEasings.standard],
};

export const arrrySlowTransition: Transition = {
  duration: motionDurations.slow,
  ease: [...motionEasings.standard],
};

export const arrryEntranceTransition: Transition = {
  duration: motionDurations.entrance,
  ease: [...motionEasings.standard],
};

export const arrrySpring: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 30,
  mass: 0.9,
};

export const arrryGentleSpring: Transition = {
  type: 'spring',
  stiffness: 220,
  damping: 26,
};
