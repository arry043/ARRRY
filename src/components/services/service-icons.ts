import type { ComponentType } from 'react';
import {
  BrainCircuit,
  Cloud,
  Cpu,
  Globe,
  LifeBuoy,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Workflow,
} from 'lucide-react';
import type { ServiceSlug } from '@/config/services';

export const serviceIcons: Record<ServiceSlug, ComponentType<{ className?: string }>> = {
  'ai-machine-learning': BrainCircuit,
  'web-development': Globe,
  'mobile-app-development': Smartphone,
  'custom-software': Cpu,
  'ui-ux-design': Palette,
  'cloud-devops': Cloud,
  'backend-api-engineering': Server,
  automation: Workflow,
  'cybersecurity-qa': ShieldCheck,
  'maintenance-support': LifeBuoy,
};

export function getServiceIcon(slug: ServiceSlug): ComponentType<{ className?: string }> {
  return serviceIcons[slug];
}
