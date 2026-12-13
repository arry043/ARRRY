'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Activity, Layers, LayoutDashboard, Rocket } from 'lucide-react';
import {
  dashboardSections,
  type DashboardPeriodId,
  type DashboardSectionId,
} from './dashboard-demo-data';
import {
  DemoChart,
  DemoContainer,
  DemoToolbar,
} from '@/components/demos/shared/DemoPrimitives';
import { arrryTransition, panelSwitchVariants, resolveTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const sectionIcons = {
  overview: LayoutDashboard,
  operations: Layers,
  releases: Rocket,
} as const;

export function DashboardDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [activeSectionId, setActiveSectionId] =
    useState<DashboardSectionId>('overview');
  const [period, setPeriod] = useState<DashboardPeriodId>('7d');

  const section =
    dashboardSections.find((s) => s.id === activeSectionId) ??
    dashboardSections[0];
  const metrics = section.metrics[period];
  const bars = section.chartData[period];

  return (
    <DemoContainer label="Web Dashboard Interactive Demo" surface="light">
      <DemoToolbar
        title="Web App Workspace"
        badge="Interactive Demo · Sample"
        icon={<Activity className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />}
        actions={
          <div className="flex gap-1" role="group" aria-label="Sample timeframe">
            {(['7d', '30d'] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
                className={cn(
                  'min-h-[28px] rounded-[var(--radius-xs)] border px-2 font-mono text-[11px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  period === p
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
                )}
              >
                {p}
              </button>
            ))}
          </div>
        }
      />

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
        {/* Responsive Sidebar (Horizontal tabs on mobile, sidebar on sm+) */}
        <nav
          aria-label="Demo dashboard navigation"
          className="flex gap-1.5 overflow-x-auto sm:col-span-4 sm:flex-col"
        >
          {dashboardSections.map((item) => {
            const Icon = sectionIcons[item.id];
            const selected = item.id === activeSectionId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveSectionId(item.id)}
                className={cn(
                  'inline-flex min-h-[36px] shrink-0 items-center gap-2 rounded-[var(--radius-xs)] border px-2.5 text-left text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  selected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary-deep)]'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Main Workspace Panel */}
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3 sm:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${section.id}-${period}`}
              variants={panelSwitchVariants}
              initial={prefersReducedMotion ? false : 'initial'}
              animate="animate"
              exit={prefersReducedMotion ? undefined : 'exit'}
              transition={resolveTransition(arrryTransition, prefersReducedMotion)}
              className="space-y-3"
            >
              <p className="text-xs font-medium text-[var(--color-charcoal)]">
                {section.heading}
              </p>

              {/* Sample Metric Cards */}
              <div className="grid grid-cols-3 gap-2">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-2.5"
                  >
                    <p className="truncate text-[10px] text-[var(--color-muted)]">
                      {metric.label}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[var(--color-charcoal)]">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Interactive Chart */}
              <DemoChart title={section.chartTitle} bars={bars} />

              {/* Sample Records */}
              <div className="space-y-1.5">
                {section.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="truncate font-medium text-[var(--color-charcoal)]">
                      <span className="mr-1.5 font-mono text-[var(--color-muted)]">
                        {item.id}
                      </span>
                      {item.title}
                    </span>
                    <span className="shrink-0 rounded-[var(--radius-pill)] bg-[var(--color-primary-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-primary-deep)]">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </DemoContainer>
  );
}
