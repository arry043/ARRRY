'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  arrryTransition,
  fadeUpVariants,
  resolveTransition,
  resolveVariants,
  viewportOnce,
} from '@/lib/motion';

export interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  trigger?: 'inView' | 'mount';
}

export function FadeIn({
  children,
  className,
  delay = 0,
  trigger = 'inView',
}: FadeInProps) {
  const prefersReducedMotion = useReducedMotion();
  const variants = resolveVariants(fadeUpVariants, prefersReducedMotion);
  const transition = resolveTransition(
    { ...arrryTransition, delay },
    prefersReducedMotion,
  );

  return (
    <motion.div
      initial={trigger === 'mount' || prefersReducedMotion ? false : 'hidden'}
      animate={trigger === 'mount' ? 'visible' : undefined}
      whileInView={trigger === 'inView' ? 'visible' : undefined}
      viewport={trigger === 'inView' ? viewportOnce : undefined}
      variants={variants}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
