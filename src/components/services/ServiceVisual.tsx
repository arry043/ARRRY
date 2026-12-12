'use client';

import type { ComponentType } from 'react';
import type { ServiceSlug } from '@/config/services';
import {
  AiPipelineVisual,
  CustomSoftwareVisual,
  MobilePreviewVisual,
  UiUxTransformationVisual,
  WebResponsiveVisual,
} from '@/components/services/ServiceVisualsPrimary';
import {
  AutomationFlowVisual,
  BackendApiVisual,
  CloudDevopsVisual,
  MaintenanceCycleVisual,
  SecurityQaVisual,
} from '@/components/services/ServiceVisualsSecondary';

const visualBySlug: Record<ServiceSlug, ComponentType> = {
  'ai-machine-learning': AiPipelineVisual,
  'web-development': WebResponsiveVisual,
  'mobile-app-development': MobilePreviewVisual,
  'custom-software': CustomSoftwareVisual,
  'ui-ux-design': UiUxTransformationVisual,
  'cloud-devops': CloudDevopsVisual,
  'backend-api-engineering': BackendApiVisual,
  automation: AutomationFlowVisual,
  'cybersecurity-qa': SecurityQaVisual,
  'maintenance-support': MaintenanceCycleVisual,
};

export interface ServiceVisualProps {
  slug: ServiceSlug;
  title: string;
}

export function ServiceVisual({ slug, title }: ServiceVisualProps) {
  const VisualComponent = visualBySlug[slug];

  return (
    <div aria-label={`${title} interactive preview`} className="mx-auto w-full max-w-[560px]">
      <VisualComponent />
    </div>
  );
}
