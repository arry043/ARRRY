import { describe, expect, it } from 'vitest';
import {
  faqItems,
  processSteps,
  technologyEcosystem,
  trustIndicators,
  whyArrryItems,
} from '@/content/home';

describe('Homepage structured content', () => {
  it('provides factual trust indicators and 4 Why ARRRY pillars', () => {
    expect(trustIndicators.length).toBeGreaterThanOrEqual(5);
    expect(whyArrryItems).toHaveLength(4);
  });

  it('defines 7 sequential development process steps', () => {
    expect(processSteps).toHaveLength(7);
    expect(processSteps.map((s) => s.step)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
    ]);
  });

  it('defines 10 unique FAQ items and 6 technology categories', () => {
    expect(faqItems).toHaveLength(10);
    const ids = new Set(faqItems.map((q) => q.id));
    expect(ids.size).toBe(10);
    expect(technologyEcosystem).toHaveLength(6);
  });
});
