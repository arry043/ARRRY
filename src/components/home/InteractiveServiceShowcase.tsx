'use client';

import { useState, type ComponentType } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Check,
  Cpu,
  Globe,
  Play,
  RotateCcw,
  Smartphone,
  Workflow,
} from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { cn } from '@/lib/utils';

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

const aiPromptExamples = [
  {
    id: 'architecture',
    prompt: 'Summarize Q4 onboarding blockers from support notes',
    steps: ['Retrieve 4 indexed docs', 'Extract recurring themes', 'Format action items'],
    reply:
      'Illustrative output: 3 recurring onboarding patterns identified—SSO setup guidance, CSV template validation, and webhook retry clarity.',
  },
  {
    id: 'triage',
    prompt: 'Classify incoming enterprise project inquiry',
    steps: ['Parse service domain', 'Identify integration scope', 'Draft discovery checklist'],
    reply:
      'Illustrative output: Categorized under AI & Backend Engineering. Suggested discovery topics: data residency, API auth model, and SLA targets.',
  },
] as const;

export function InteractiveServiceShowcase() {
  const [activeTab, setActiveTab] = useState<DemoId>('ai');
  const [aiSampleIdx, setAiSampleIdx] = useState(0);
  const [webView, setWebView] = useState<'architecture' | 'performance'>('architecture');
  const [mobileScreen, setMobileScreen] = useState<'overview' | 'tasks' | 'alerts'>('overview');
  const [autoStep, setAutoStep] = useState<number>(1);
  const [customFilter, setCustomFilter] = useState<'all' | 'active' | 'review'>('all');

  const currentTab = demoTabs.find((t) => t.id === activeTab) ?? demoTabs[0];
  const aiSample = aiPromptExamples[aiSampleIdx];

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
            illustrative product prototypes.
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
              Illustrative Interactive Preview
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

          {/* Right Interactive Prototype */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 sm:p-5"
              >
                {activeTab === 'ai' && (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[var(--color-charcoal)]">
                        Sample Prompt Selector
                      </span>
                      <div className="flex gap-2">
                        {aiPromptExamples.map((ex, idx) => (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => setAiSampleIdx(idx)}
                            className={cn(
                              'min-h-[36px] rounded-[var(--radius-xs)] border px-3 text-xs font-medium cursor-pointer',
                              aiSampleIdx === idx
                                ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary-deep)]'
                                : 'border-[var(--color-border)] bg-white text-[var(--color-slate)]',
                            )}
                          >
                            Example {idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-3 text-sm text-[var(--color-charcoal)]">
                      <span className="font-mono text-[11px] uppercase text-[var(--color-muted)]">
                        Prompt
                      </span>
                      <p className="mt-1 font-medium">{aiSample.prompt}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {aiSample.steps.map((step, i) => (
                        <div
                          key={step}
                          className="flex items-center gap-2 rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] px-3 py-2 text-xs text-[var(--color-primary-deep)]"
                        >
                          <span className="font-mono font-semibold">0{i + 1}</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-3.5 text-xs leading-relaxed text-[var(--color-muted-on-dark)]">
                      {aiSample.reply}
                    </div>
                  </div>
                )}

                {activeTab === 'web' && (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-border-strong)]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-border-strong)]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
                        <span className="ml-2 font-mono text-xs text-[var(--color-muted)]">
                          workspace.arrry.demo
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setWebView('architecture')}
                          className={cn(
                            'min-h-[34px] rounded-[var(--radius-xs)] px-2.5 text-xs font-medium cursor-pointer',
                            webView === 'architecture'
                              ? 'bg-[var(--color-primary)] text-white'
                              : 'bg-white text-[var(--color-slate)] border border-[var(--color-border)]',
                          )}
                        >
                          Architecture
                        </button>
                        <button
                          type="button"
                          onClick={() => setWebView('performance')}
                          className={cn(
                            'min-h-[34px] rounded-[var(--radius-xs)] px-2.5 text-xs font-medium cursor-pointer',
                            webView === 'performance'
                              ? 'bg-[var(--color-primary)] text-white'
                              : 'bg-white text-[var(--color-slate)] border border-[var(--color-border)]',
                          )}
                        >
                          Surface States
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {webView === 'architecture' ? (
                        <>
                          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-3">
                            <p className="text-[11px] text-[var(--color-muted)]">Rendering</p>
                            <p className="mt-1 text-sm font-medium">SSR + App Router</p>
                          </div>
                          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-3">
                            <p className="text-[11px] text-[var(--color-muted)]">Type Safety</p>
                            <p className="mt-1 text-sm font-medium">Strict TypeScript</p>
                          </div>
                          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-3">
                            <p className="text-[11px] text-[var(--color-muted)]">Validation</p>
                            <p className="mt-1 text-sm font-medium">Shared Zod Schemas</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-3">
                            <p className="text-[11px] text-[var(--color-primary)]">Accessibility</p>
                            <p className="mt-1 text-sm font-medium">WCAG Focus Rings</p>
                          </div>
                          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-3">
                            <p className="text-[11px] text-[var(--color-muted)]">Responsive</p>
                            <p className="mt-1 text-sm font-medium">320px → 1920px</p>
                          </div>
                          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-3">
                            <p className="text-[11px] text-[var(--color-muted)]">Motion</p>
                            <p className="mt-1 text-sm font-medium">Reduced-Motion Safe</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'mobile' && (
                  <div className="mx-auto max-w-[290px] rounded-[20px] border-2 border-[var(--color-charcoal)] bg-white p-3.5 shadow-[var(--shadow-card)]">
                    <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--color-border-strong)]" />
                    <div className="rounded-[var(--radius-sm)] bg-[var(--color-soft-white)] p-3">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-primary)]">
                        {mobileScreen === 'overview'
                          ? 'Screen 01 · Overview'
                          : mobileScreen === 'tasks'
                            ? 'Screen 02 · Tasks'
                            : 'Screen 03 · Activity'}
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-[var(--color-charcoal)]">
                        {mobileScreen === 'overview'
                          ? 'Unified mobile home dashboard'
                          : mobileScreen === 'tasks'
                            ? 'Approval queue & quick actions'
                            : 'Real-time notification feed'}
                      </p>
                      <div className="mt-3 space-y-2">
                        <div className="h-7 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-2.5 flex items-center text-xs text-[var(--color-slate)]">
                          {mobileScreen === 'overview'
                            ? 'Active Module: Core Sync'
                            : mobileScreen === 'tasks'
                              ? 'Review: Release Checklist'
                              : 'Alert: Deployment Ready'}
                        </div>
                        <div className="h-7 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-2.5 flex items-center text-xs text-[var(--color-slate)]">
                          Touch target ≥ 44px
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-1.5">
                      {(['overview', 'tasks', 'alerts'] as const).map((scr) => (
                        <button
                          key={scr}
                          type="button"
                          onClick={() => setMobileScreen(scr)}
                          className={cn(
                            'min-h-[36px] rounded-[var(--radius-xs)] text-xs font-medium capitalize cursor-pointer',
                            mobileScreen === scr
                              ? 'bg-[var(--color-primary)] text-white'
                              : 'bg-[var(--color-soft-white)] text-[var(--color-slate)]',
                          )}
                        >
                          {scr}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'automation' && (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[var(--color-charcoal)]">
                        Workflow Execution Preview
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Play className="h-3.5 w-3.5" />}
                          onClick={() =>
                            setAutoStep((prev) => (prev >= 3 ? 1 : prev + 1))
                          }
                        >
                          Advance Step
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                          onClick={() => setAutoStep(1)}
                        >
                          Reset
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {[
                        { num: 1, title: 'Trigger Event', detail: 'Form / Webhook' },
                        { num: 2, title: 'Validate & Enrich', detail: 'Schema + Rules' },
                        { num: 3, title: 'Dispatch Action', detail: 'CRM + Notification' },
                      ].map((node) => {
                        const completed = autoStep >= node.num;
                        return (
                          <div
                            key={node.num}
                            className={cn(
                              'rounded-[var(--radius-sm)] border p-3.5 transition-colors',
                              completed
                                ? 'border-[var(--color-primary)] bg-white'
                                : 'border-[var(--color-border)] bg-white/60 opacity-70',
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs text-[var(--color-primary)]">
                                Node 0{node.num}
                              </span>
                              {completed && (
                                <Check
                                  className="h-4 w-4 text-[var(--color-primary)]"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <p className="mt-2 text-sm font-medium text-[var(--color-charcoal)]">
                              {node.title}
                            </p>
                            <p className="text-xs text-[var(--color-slate)]">
                              {node.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'custom' && (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[var(--color-charcoal)]">
                        Operations Queue Filter
                      </span>
                      <div className="flex gap-1.5">
                        {(['all', 'active', 'review'] as const).map((filter) => (
                          <button
                            key={filter}
                            type="button"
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
