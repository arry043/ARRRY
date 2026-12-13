import {
  arrryEntranceTransition,
  arrryFastTransition,
  arrrySpring,
  arrryTransition,
} from './transitions';
import {
  fadeInVariants,
  fadeUpVariants,
  panelSwitchVariants,
  scaleInVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from './variants';

export const viewportOnce = {
  once: true,
  amount: 0.05,
} as const;

export const hoverLift = {
  y: -2,
  transition: arrryFastTransition,
} as const;

export const pressTap = {
  scale: 0.985,
  transition: arrryFastTransition,
} as const;

export const motionPresets = {
  transitions: {
    fast: arrryFastTransition,
    standard: arrryTransition,
    entrance: arrryEntranceTransition,
    spring: arrrySpring,
  },
  variants: {
    fadeIn: fadeInVariants,
    fadeUp: fadeUpVariants,
    scaleIn: scaleInVariants,
    staggerContainer: staggerContainerVariants,
    staggerItem: staggerItemVariants,
    panelSwitch: panelSwitchVariants,
  },
  viewport: viewportOnce,
  interactions: {
    hoverLift,
    pressTap,
  },
} as const;
