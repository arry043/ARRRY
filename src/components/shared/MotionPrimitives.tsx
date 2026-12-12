'use client';

import type { ReactNode } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  arrryTransition,
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '@/lib/motion';

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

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
  return (
    <motion.div
      initial="hidden"
      animate={trigger === 'mount' ? 'visible' : undefined}
      whileInView={trigger === 'inView' ? 'visible' : undefined}
      viewport={trigger === 'inView' ? { once: true, amount: 0.05 } : undefined}
      variants={fadeUpVariants}
      transition={{ ...arrryTransition, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className,
  trigger = 'inView',
}: {
  children: ReactNode;
  className?: string;
  trigger?: 'inView' | 'mount';
}) {
  return (
    <motion.div
      initial="hidden"
      animate={trigger === 'mount' ? 'visible' : undefined}
      whileInView={trigger === 'inView' ? 'visible' : undefined}
      viewport={trigger === 'inView' ? { once: true, amount: 0.05 } : undefined}
      variants={staggerContainerVariants}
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
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}
