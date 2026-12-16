'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  arrryTransition,
  resolveTransition,
  resolveVariants,
  scaleInVariants,
  viewportOnce,
} from '@/lib/motion';

export interface ScaleInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  trigger?: 'inView' | 'mount';
}

export function ScaleIn({
  children,
  className,
  delay = 0,
  trigger = 'inView',
}: ScaleInProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={trigger === 'mount' || prefersReducedMotion ? false : 'hidden'}
      animate={trigger === 'mount' ? 'visible' : undefined}
      whileInView={trigger === 'inView' ? 'visible' : undefined}
      viewport={trigger === 'inView' ? viewportOnce : undefined}
      variants={resolveVariants(scaleInVariants, prefersReducedMotion)}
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
