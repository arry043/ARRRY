'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  resolveVariants,
  staggerContainerVariants,
  staggerItemVariants,
  viewportOnce,
} from '@/lib/motion';

export interface StaggerProps {
  children: ReactNode;
  className?: string;
  trigger?: 'inView' | 'mount';
}

export function StaggerGroup({
  children,
  className,
  trigger = 'inView',
}: StaggerProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : 'hidden'}
      animate={trigger === 'mount' ? 'visible' : undefined}
      whileInView={trigger === 'inView' ? 'visible' : undefined}
      viewport={trigger === 'inView' ? viewportOnce : undefined}
      variants={resolveVariants(staggerContainerVariants, prefersReducedMotion)}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      variants={resolveVariants(staggerItemVariants, prefersReducedMotion)}
      className={className}
    >
      {children}
    </motion.div>
  );
}
