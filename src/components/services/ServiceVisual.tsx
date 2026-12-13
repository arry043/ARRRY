'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import type { ServiceSlug } from '@/config/services';
import { Skeleton } from '@/components/ui/Skeleton';

function DemoLoadingSkeleton() {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-4 h-28 w-full" />
      <Skeleton className="mt-3 h-16 w-full" />
    </div>
  );
}

const AiDemo = dynamic(
  () => import('@/components/demos/AiDemo/AiDemo').then((m) => m.AiDemo),
  { loading: () => <DemoLoadingSkeleton /> },
);

const DashboardDemo = dynamic(
  () =>
    import('@/components/demos/DashboardDemo/DashboardDemo').then(
      (m) => m.DashboardDemo,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const MobileAppDemo = dynamic(
  () =>
    import('@/components/demos/MobileAppDemo/MobileAppDemo').then(
      (m) => m.MobileAppDemo,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const AutomationDemo = dynamic(
  () =>
    import('@/components/demos/AutomationDemo/AutomationDemo').then(
      (m) => m.AutomationDemo,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const ApiDemo = dynamic(
  () => import('@/components/demos/ApiDemo/ApiDemo').then((m) => m.ApiDemo),
  { loading: () => <DemoLoadingSkeleton /> },
);

const CustomSoftwareVisual = dynamic(
  () =>
    import('@/components/services/ServiceVisualsPrimary').then(
      (m) => m.CustomSoftwareVisual,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const UiUxTransformationVisual = dynamic(
  () =>
    import('@/components/services/ServiceVisualsPrimary').then(
      (m) => m.UiUxTransformationVisual,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const CloudDevopsVisual = dynamic(
  () =>
    import('@/components/services/ServiceVisualsSecondary').then(
      (m) => m.CloudDevopsVisual,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const SecurityQaVisual = dynamic(
  () =>
    import('@/components/services/ServiceVisualsSecondary').then(
      (m) => m.SecurityQaVisual,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const MaintenanceCycleVisual = dynamic(
  () =>
    import('@/components/services/ServiceVisualsSecondary').then(
      (m) => m.MaintenanceCycleVisual,
    ),
  { loading: () => <DemoLoadingSkeleton /> },
);

const visualBySlug: Record<ServiceSlug, ComponentType> = {
  'ai-machine-learning': () => <AiDemo surface="dark" />,
  'web-development': DashboardDemo,
  'mobile-app-development': MobileAppDemo,
  'custom-software': CustomSoftwareVisual,
  'ui-ux-design': UiUxTransformationVisual,
  'cloud-devops': CloudDevopsVisual,
  'backend-api-engineering': ApiDemo,
  automation: AutomationDemo,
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
    <div
      aria-label={`${title} interactive preview`}
      className="mx-auto w-full max-w-[560px]"
    >
      <VisualComponent />
    </div>
  );
}
