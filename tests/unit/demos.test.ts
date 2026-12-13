import { describe, expect, it } from 'vitest';
import {
  aiPromptPresets,
  aiWorkflowStages,
  resolveSimulatedAiResponse,
} from '@/components/demos/AiDemo/ai-demo-data';
import { dashboardSections } from '@/components/demos/DashboardDemo/dashboard-demo-data';
import {
  initialMobileNotifications,
  mobileBookingSlots,
} from '@/components/demos/MobileAppDemo/mobile-demo-data';
import { automationNodes } from '@/components/demos/AutomationDemo/automation-demo-data';
import { apiDemoEndpoints } from '@/components/demos/ApiDemo/api-demo-data';

describe('Interactive demo deterministic data', () => {
  it('provides 4 AI workflow stages, 3 presets, and deterministic custom prompt resolution', () => {
    expect(aiWorkflowStages).toHaveLength(4);
    expect(aiPromptPresets).toHaveLength(3);

    const matched = resolveSimulatedAiResponse(aiPromptPresets[1].prompt);
    expect(matched.id).toBe('extraction');

    const custom = resolveSimulatedAiResponse('Summarize our architecture');
    expect(custom.id).toBe('custom');
    expect(custom.response).toContain('Simulated response');
  });

  it('provides dashboard sections with 7d and 30d metrics and chart bars', () => {
    expect(dashboardSections).toHaveLength(3);
    for (const section of dashboardSections) {
      expect(section.metrics['7d']).toHaveLength(3);
      expect(section.metrics['30d']).toHaveLength(3);
      expect(section.chartData['7d']).toHaveLength(4);
      expect(section.chartData['30d']).toHaveLength(4);
    }
  });

  it('provides mobile booking slots and sample notifications', () => {
    expect(mobileBookingSlots.length).toBeGreaterThanOrEqual(3);
    expect(initialMobileNotifications.length).toBeGreaterThanOrEqual(2);
  });

  it('provides 4 sequential automation nodes and 3 deterministic API endpoints', () => {
    expect(automationNodes.map((n) => n.step)).toEqual([1, 2, 3, 4]);
    expect(apiDemoEndpoints.map((e) => `${e.method} ${e.path}`)).toEqual([
      'GET /api/v1/products',
      'POST /api/v1/orders',
      'GET /api/v1/users',
    ]);
    for (const ep of apiDemoEndpoints) {
      expect(() => JSON.parse(ep.responsePayload)).not.toThrow();
    }
  });
});
