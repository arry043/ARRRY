'use client';

import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { reducedMotionConfig } from '@/lib/motion';

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion={reducedMotionConfig.reducedMotion}>
      {children}
    </MotionConfig>
  );
}
