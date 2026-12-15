'use client';

import { useState, type ComponentType } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Bot, Cpu, Globe, Smartphone, Workflow } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  arrryTransition,
  panelSwitchVariants,
  resolveTransition,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

function DemoTabSkeleton() {
  return (
    <div className="min-h-[380px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="mt-4 h-24 w-full" />
      <Skeleton className="mt-3 h-24 w-full" />
      <Skeleton className="mt-3 h-14 w-full" />
    </div>
  );
}

const AiDemo = dynamic(
  () => import('@/components/demos/AiDemo/AiDemo').then((m) => m.AiDemo),
  { loading: () => <DemoTabSkeleton /> },
);

const DashboardDemo = dynamic(
  () =>
    import('@/components/demos/DashboardDemo/DashboardDemo').then(
      (m) => m.DashboardDemo,
    ),
  { loading: () => <DemoTabSkeleton /> },
);

const MobileAppDemo = dynamic(
  () =>
    import('@/components/demos/MobileAppDemo/MobileAppDemo').then(
      (m) => m.MobileAppDemo,
    ),
  { loading: () => <DemoTabSkeleton /> },
);

const AutomationDemo = dynamic(
  () =>
    import('@/components/demos/AutomationDemo/AutomationDemo').then(
      (m) => m.AutomationDemo,
    ),
  { loading: () => <DemoTabSkeleton /> },
);

type DemoId = 'ai' | 'web' | 'mobile' | 'automation' | 'custom';

interface DemoTab {
  id: DemoId;
  label: string;
  headline: string;
  description: string;
  route: string;
  icon: ComponentType<{ className?: string }>;
}

const demoTabs: readonly DemoTab[] = [
  {
    id: 'ai',
    label: 'AI Solutions',
    headline: 'Retrieval-Augmented AI Workflows & Copilots',
    description:
      'Connect LLMs securely to structured documents, internal APIs, and guarded business actions.',
    route: '/services/ai-machine-learning',
    icon: Bot,
  },
  {
    id: 'web',
    label: 'Web Experiences',
    headline: 'High-Performance Web Apps & SaaS Dashboards',
    description:
      'Responsive interfaces built with semantic architecture, clean state transitions, and fast server rendering.',
    route: '/services/web-development',
    icon: Globe,
  },
  {
    id: 'mobile',
    label: 'Mobile Applications',
    headline: 'Native-Feel iOS & Android Product Experiences',
    description:
      'Touch-first mobile applications with smooth navigation, offline-aware patterns, and reliable APIs.',
    route: '/services/mobile-app-development',
    icon: Smartphone,
  },
  {
    id: 'automation',
    label: 'Business Automation',
    headline: 'Event-Driven Workflows & System Integrations',
    description:
      'Eliminate manual handoffs by connecting intake forms, validation, CRM records, and notifications.',
    route: '/services/automation',
    icon: Workflow,
  },
  {
    id: 'custom',
    label: 'Custom Software',
    headline: 'Internal Operations, CRM & Workflow Systems',
    description:
      'Purpose-built software shaped around your organization’s exact approval paths and data rules.',
    route: '/services/custom-software',
    icon: Cpu,
  },
];

export function InteractiveServiceShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<DemoId>('ai');
  const [customFilter, setCustomFilter] = useState<'all' | 'active' | 'review'>('all');

  const currentTab = demoTabs.find((t) => t.id === activeTab) ?? demoTabs[0];

  const customRecords = [
    { id: 'REQ-104', name: 'Inventory Sync Engine', stage: 'active' as const },
    { id: 'REQ-105', name: 'Partner Portal Access', stage: 'review' as const },
    { id: 'REQ-106', name: 'Billing Reconciliation', stage: 'active' as const },
  ].filter((r) => (customFilter === 'all' ? true : r.stage === customFilter));

  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            Interactive Capabilities
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            Explore what ARRRY builds
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            Switch between engineering disciplines below and interact with
            illustrative product demonstrations.
          </p>
        </div>

        {/* Interactive Tab Selector */}
        <div
          role="tablist"
          aria-label="Service Demonstrations"
          className="mt-8 flex flex-wrap gap-2"
        >
          {demoTabs.map((tab) => {
            const Icon = tab.icon;
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-xs)] border px-4 text-sm font-medium transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  selected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-[var(--shadow-card)]'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-slate)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-charcoal)]',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Showcase Canvas */}
        <div
          role="tabpanel"
          id={`panel-${currentTab.id}`}
          aria-labelledby={`tab-${currentTab.id}`}
          className="mt-6 grid grid-cols-1 gap-8 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-elevated)] sm:p-8 lg:grid-cols-12 lg:items-center"
        >
          {/* Left Explanation */}
          <div className="lg:col-span-5">
            <Badge variant="neutral" className="mb-3">
              Illustrative Interactive Demo
            </Badge>
            <h3 className="text-heading-sm text-[var(--color-charcoal)]">
              {currentTab.headline}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-slate)] sm:text-base">
              {currentTab.description}
            </p>
            <div className="mt-6">
              <ButtonLink
                href={currentTab.route}
                variant="secondary"
                size="md"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Explore {currentTab.label}
              </ButtonLink>
            </div>
          </div>

          {/* Right Interactive Demo */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={panelSwitchVariants}
                initial={prefersReducedMotion ? false : 'initial'}
                animate="animate"
                exit={prefersReducedMotion ? undefined : 'exit'}
                transition={resolveTransition(arrryTransition, prefersReducedMotion)}
              >
                {activeTab === 'ai' && <AiDemo surface="light" />}
                {activeTab === 'web' && <DashboardDemo />}
                {activeTab === 'mobile' && <MobileAppDemo />}
                {activeTab === 'automation' && <AutomationDemo />}
                {activeTab === 'custom' && (
                  <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[var(--color-charcoal)]">
                        Operations Queue Filter · Sample
                      </span>
                      <div className="flex gap-1.5">
                        {(['all', 'active', 'review'] as const).map((filter) => (
                          <button
                            key={filter}
                            type="button"
                            aria-pressed={customFilter === filter}
                            onClick={() => setCustomFilter(filter)}
                            className={cn(
                              'min-h-[34px] rounded-[var(--radius-xs)] px-2.5 text-xs font-medium capitalize cursor-pointer',
                              customFilter === filter
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'border border-[var(--color-border)] bg-white text-[var(--color-slate)]',
                            )}
                          >
                            {filter}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white">
                      {customRecords.map((rec) => (
                        <div
                          key={rec.id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs text-[var(--color-muted)]">
                              {rec.id}
                            </span>
                            <span className="font-medium text-[var(--color-charcoal)]">
                              {rec.name}
                            </span>
                          </div>
                          <Badge
                            variant={rec.stage === 'active' ? 'success' : 'warning'}
                            dot
                          >
                            {rec.stage}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </Section>
  );
}
