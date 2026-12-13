import { describe, expect, it } from 'vitest';
import {
  arrryFastTransition,
  arrryTransition,
  createSlideInVariants,
  fadeUpVariants,
  instantTransition,
  motionDurations,
  motionPresets,
  reducedMotionConfig,
  resolveTransition,
  resolveVariants,
} from '@/lib/motion';

describe('Centralized motion system', () => {
  it('defines consistent duration tokens and user reduced-motion config', () => {
    expect(motionDurations.fast).toBe(0.15);
    expect(motionDurations.standard).toBe(0.24);
    expect(motionDurations.entrance).toBe(0.52);
    expect(reducedMotionConfig.reducedMotion).toBe('user');
    expect(motionPresets.viewport.once).toBe(true);
  });

  it('resolves instant transitions and static variants when reduced motion is enabled', () => {
    expect(resolveTransition(arrryTransition, false)).toBe(arrryTransition);
    expect(resolveTransition(arrryFastTransition, true)).toEqual(instantTransition);

    const reducedVariants = resolveVariants(fadeUpVariants, true);
    expect(reducedVariants.hidden).toEqual({ opacity: 1 });
    expect(reducedVariants.visible).toEqual({
      opacity: 1,
      transition: instantTransition,
    });
  });

  it('creates directional slide-in variants without altering opacity targets', () => {
    const left = createSlideInVariants('left', 20);
    const right = createSlideInVariants('right', 20);
    expect(left.hidden).toEqual({ opacity: 0, x: -20, y: 0 });
    expect(right.hidden).toEqual({ opacity: 0, x: 20, y: 0 });
  });
});
