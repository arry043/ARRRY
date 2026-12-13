'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  arrryTransition,
  fadeInVariants,
  resolveTransition,
  resolveVariants,
  viewportOnce,
} from '@/lib/motion';

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={viewportOnce}
      variants={resolveVariants(fadeInVariants, prefersReducedMotion)}
      transition={resolveTransition(
        { ...arrryTransition, delay },
        prefersReducedMotion,
      )}
      className={className}
    >
      {children}
    </motion.div>
  );
}
