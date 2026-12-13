'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  arrryEntranceTransition,
  createSlideInVariants,
  resolveTransition,
  resolveVariants,
  viewportOnce,
} from '@/lib/motion';

export interface SlideInProps {
  children: ReactNode;
  className?: string;
  direction?: 'left' | 'right' | 'up' | 'down';
  delay?: number;
  trigger?: 'inView' | 'mount';
}

export function SlideIn({
  children,
  className,
  direction = 'up',
  delay = 0,
  trigger = 'inView',
}: SlideInProps) {
  const prefersReducedMotion = useReducedMotion();
  const variants = resolveVariants(
    createSlideInVariants(direction),
    prefersReducedMotion,
  );

  return (
    <motion.div
      initial={prefersReducedMotion ? false : 'hidden'}
      animate={trigger === 'mount' ? 'visible' : undefined}
      whileInView={trigger === 'inView' ? 'visible' : undefined}
      viewport={trigger === 'inView' ? viewportOnce : undefined}
      variants={variants}
      transition={resolveTransition(
        { ...arrryEntranceTransition, delay },
        prefersReducedMotion,
      )}
      className={className}
    >
      {children}
    </motion.div>
  );
}
