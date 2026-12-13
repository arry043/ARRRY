import { describe, expect, it } from 'vitest';
import { aboutContent } from '@/content/about';
import {
  processFaqs,
  processStages,
  processTimelineNodes,
} from '@/content/process';

describe('About & Process content (Phase 08)', () => {
  it('defines all 8 process stages in exact canonical order', () => {
    expect(processStages).toHaveLength(8);
    expect(processStages.map((s) => s.name)).toEqual([
      'Discovery',
      'Requirement Analysis',
      'Planning',
      'UI/UX Design',
      'Development',
      'Testing & QA',
      'Deployment',
      'Maintenance & Support',
    ]);
    expect(processStages.map((s) => s.number)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
      '08',
    ]);
  });

  it('defines interactive timeline nodes and process FAQs', () => {
    expect(processTimelineNodes).toHaveLength(9);
    expect(processFaqs.length).toBeGreaterThanOrEqual(4);
    for (const stage of processStages) {
      expect(stage.activities.length).toBeGreaterThanOrEqual(4);
      expect(stage.deliverables.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('provides About hero, mission/vision, principles, and delivery model', () => {
    expect(aboutContent.hero.headline).toBe(
      'Building Technology Around Your Vision.',
    );
    expect(aboutContent.mission.statement.length).toBeGreaterThan(20);
    expect(aboutContent.vision.statement.length).toBeGreaterThan(20);
    expect(aboutContent.principles.length).toBeGreaterThanOrEqual(6);
    expect(aboutContent.deliveryModel.lanes).toHaveLength(4);
  });
});
