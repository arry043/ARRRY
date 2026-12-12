'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Bell,
  Bot,
  Check,
  Database,
  FileSearch,
  Laptop,
  Layers,
  LayoutGrid,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* 01. AI & Machine Learning — Input -> Retrieval -> Reasoning -> Response    */
/* -------------------------------------------------------------------------- */
const aiPipelines = [
  {
    id: 'rag',
    label: 'Knowledge Q&A',
    query: 'What is our refund approval flow for annual enterprise plans?',
    retrieval: '3 policy chunks matched (v2.4)',
    reasoning: 'Role check passed · Grounded context',
    response:
      'Annual enterprise refunds require account-lead review inside the billing queue before confirmation.',
  },
  {
    id: 'extract',
    label: 'Doc Extraction',
    query: 'Extract scope, timeline, and integrations from uploaded PDF brief',
    retrieval: 'Parsed 12 sections into JSON schema',
    reasoning: 'Zod schema validated · 0 missing keys',
    response:
      'Structured brief queued for human review: Web Portal + REST Sync + Role Permissions.',
  },
] as const;

export function AiPipelineVisual() {
  const prefersReducedMotion = useReducedMotion();
  const [sampleIdx, setSampleIdx] = useState(0);
  const current = aiPipelines[sampleIdx];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] p-4 text-white shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-dark)] pb-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-[var(--color-primary-on-dark)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted-on-dark)]">
            AI Retrieval Pipeline · Illustrative
          </span>
        </div>
        <div className="flex gap-1.5">
          {aiPipelines.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={sampleIdx === idx}
              onClick={() => setSampleIdx(idx)}
              className={cn(
                'min-h-[32px] rounded-[var(--radius-xs)] border px-2.5 text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-on-dark)]',
                sampleIdx === idx
                  ? 'border-[var(--color-primary-on-dark)] bg-[var(--color-charcoal-deep)] text-[var(--color-primary-on-dark)]'
                  : 'border-[var(--color-border-dark)] bg-transparent text-[var(--color-muted-on-dark)] hover:text-white',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        key={current.id}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-4 space-y-3"
      >
        <div className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
            01 · User Input
          </p>
          <p className="mt-1 text-xs leading-relaxed text-white sm:text-sm">
            {current.query}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--color-primary-on-dark)]">
              <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>02 · Context Retrieval</span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--color-muted-on-dark)]">
              {current.retrieval}
            </p>
          </div>
          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--color-primary-on-dark)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>03 · Guarded Reasoning</span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--color-muted-on-dark)]">
              {current.reasoning}
            </p>
          </div>
        </div>

        <div className="rounded-[var(--radius-xs)] border border-[var(--color-primary)] bg-[var(--color-primary-deep)]/40 p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-primary-on-dark)]">
            04 · Cited Output
          </p>
          <p className="mt-1 text-xs leading-relaxed text-white">
            {current.response}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02. Web Development — Responsive Layout Transformation                     */
/* -------------------------------------------------------------------------- */
const webViewports = [
  {
    id: 'desktop',
    label: 'Desktop',
    icon: Monitor,
    columns: '3-Column Grid · 1280px',
    previewCols: 'grid-cols-3',
    note: 'SSR Next.js App Router + Semantic Landmarks',
  },
  {
    id: 'tablet',
    label: 'Tablet',
    icon: Tablet,
    columns: '2-Column Grid · 768px',
    previewCols: 'grid-cols-2',
    note: 'Balanced Cards + Touch-Ready Header',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    icon: Smartphone,
    columns: 'Single Stack · 375px',
    previewCols: 'grid-cols-1',
    note: 'Zero Horizontal Overflow · 44px+ Targets',
  },
] as const;

export function WebResponsiveVisual() {
  const [viewportIdx, setViewportIdx] = useState(0);
  const current = webViewports[viewportIdx];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-border-strong)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-border-strong)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
          <span className="ml-1.5 font-mono text-[11px] text-[var(--color-muted)]">
            Responsive UI · Preview
          </span>
        </div>

        <div className="flex gap-1">
          {webViewports.map((vp, idx) => {
            const Icon = vp.icon;
            const active = idx === viewportIdx;
            return (
              <button
                key={vp.id}
                type="button"
                aria-pressed={active}
                onClick={() => setViewportIdx(idx)}
                className={cn(
                  'inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-xs)] border px-2 text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{vp.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4">
        <div className="flex items-center justify-between text-[11px] font-mono text-[var(--color-slate)]">
          <span>{current.columns}</span>
          <span className="text-[var(--color-primary)]">WCAG AA</span>
        </div>

        <div
          className={cn(
            'mx-auto mt-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-3 transition-all',
            current.id === 'mobile'
              ? 'max-w-[230px]'
              : current.id === 'tablet'
                ? 'max-w-[340px]'
                : 'w-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
            <span className="h-2.5 w-14 rounded bg-[var(--color-charcoal)]" />
            <span className="h-4 w-12 rounded-[var(--radius-xs)] bg-[var(--color-primary)]" />
          </div>
          <div className={cn('mt-3 grid gap-2', current.previewCols)}>
            <div className="rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-2">
              <div className="h-2 w-10 rounded bg-[var(--color-primary)]" />
              <div className="mt-1.5 h-1.5 w-full rounded bg-[var(--color-border-strong)]" />
            </div>
            <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-2">
              <div className="h-2 w-10 rounded bg-[var(--color-charcoal)]" />
              <div className="mt-1.5 h-1.5 w-full rounded bg-[var(--color-border-strong)]" />
            </div>
            <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-2">
              <div className="h-2 w-10 rounded bg-[var(--color-charcoal)]" />
              <div className="mt-1.5 h-1.5 w-full rounded bg-[var(--color-border-strong)]" />
            </div>
          </div>
        </div>

        <p className="mt-3 text-center text-xs text-[var(--color-slate)]">
          {current.note}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03. Mobile App Development — Connected Smartphone Screen Flow              */
/* -------------------------------------------------------------------------- */
const mobileScreens = [
  {
    id: 'home',
    tab: 'Overview',
    title: 'Today Workspace',
    items: ['Order Sync · Up to date', 'Pending Approvals · 3 items'],
    status: 'API Connected',
  },
  {
    id: 'actions',
    tab: 'Booking',
    title: 'Schedule Slot',
    items: ['10:30 AM · Confirmed', 'Location & Notes Saved'],
    status: 'Touch-First',
  },
  {
    id: 'alerts',
    tab: 'Alerts',
    title: 'Activity Feed',
    items: ['Status updated via webhook', 'Offline cache synchronized'],
    status: 'Deep Link Ready',
  },
] as const;

export function MobilePreviewVisual() {
  const [screenIdx, setScreenIdx] = useState(0);
  const current = mobileScreens[screenIdx];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
        <div className="space-y-2.5 sm:col-span-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-primary)]">
            Interactive Screen Flow
          </p>
          {mobileScreens.map((scr, idx) => {
            const active = idx === screenIdx;
            return (
              <button
                key={scr.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScreenIdx(idx)}
                className={cn(
                  'flex w-full items-center justify-between rounded-[var(--radius-xs)] border px-3 py-2.5 text-left text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  active
                    ? 'border-[var(--color-primary)] bg-white text-[var(--color-primary)] shadow-[var(--shadow-card)]'
                    : 'border-[var(--color-border)] bg-white/70 text-[var(--color-slate)] hover:bg-white',
                )}
              >
                <span>0{idx + 1} · {scr.tab}</span>
                <span className="font-mono text-[10px] opacity-75">View</span>
              </button>
            );
          })}
        </div>

        <div className="sm:col-span-7">
          <div className="mx-auto max-w-[260px] rounded-[22px] border-2 border-[var(--color-charcoal)] bg-white p-3.5 shadow-[var(--shadow-card)]">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--color-border-strong)]" />
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <span className="font-mono text-[10px] uppercase text-[var(--color-primary)]">
                {current.status}
              </span>
              <Bell className="h-3.5 w-3.5 text-[var(--color-slate)]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--color-charcoal)]">
              {current.title}
            </p>
            <div className="mt-3 space-y-2">
              {current.items.map((row) => (
                <div
                  key={row}
                  className="flex items-center gap-2 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-2 text-xs text-[var(--color-charcoal)]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>{row}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1 border-t border-[var(--color-border)] pt-2.5">
              {mobileScreens.map((scr, idx) => (
                <span
                  key={scr.id}
                  className={cn(
                    'rounded-[var(--radius-xs)] py-1 text-center text-[10px] font-medium',
                    idx === screenIdx
                      ? 'bg-[var(--color-primary-light)] text-[var(--color-primary-deep)]'
                      : 'text-[var(--color-muted)]',
                  )}
                >
                  {scr.tab}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04. Custom Software — Connected Business Modules Dashboard                 */
/* -------------------------------------------------------------------------- */
const businessModules = [
  {
    id: 'orders',
    name: 'Orders & Intake',
    role: 'Operations Role',
    records: ['ORD-402 · Validated', 'ORD-403 · Ready for Dispatch'],
  },
  {
    id: 'inventory',
    name: 'Inventory Sync',
    role: 'Warehouse Role',
    records: ['SKU Batch · Reconciled', 'Supplier PO · Approved'],
  },
  {
    id: 'access',
    name: 'Audit & RBAC',
    role: 'Admin Role',
    records: ['Permission Policy · Enforced', 'Export Log · Recorded'],
  },
] as const;

export function CustomSoftwareVisual() {
  const [moduleIdx, setModuleIdx] = useState(0);
  const active = businessModules[moduleIdx];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <LayoutGrid className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
            Connected Operations Platform
          </span>
        </div>
        <span className="rounded-[var(--radius-pill)] bg-[var(--color-primary-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--color-primary)]">
          Illustrative View
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {businessModules.map((mod, idx) => (
          <button
            key={mod.id}
            type="button"
            aria-pressed={idx === moduleIdx}
            onClick={() => setModuleIdx(idx)}
            className={cn(
              'min-h-[40px] rounded-[var(--radius-xs)] border px-2 py-1.5 text-center text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
              idx === moduleIdx
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]',
            )}
          >
            {mod.name.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-[var(--color-charcoal)]">
            {active.name}
          </h3>
          <span className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-2 py-0.5 font-mono text-[11px] text-[var(--color-slate)]">
            {active.role}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {active.records.map((rec) => (
            <div
              key={rec}
              className="flex items-center justify-between rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-3 py-2 text-xs text-[var(--color-charcoal)]"
            >
              <span>{rec}</span>
              <Database className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05. UI/UX Design — Wireframe to Interface Transformation                   */
/* -------------------------------------------------------------------------- */
export function UiUxTransformationVisual() {
  const [stage, setStage] = useState<'wireframe' | 'system'>('system');

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
            Wireframe → Design System
          </span>
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            aria-pressed={stage === 'wireframe'}
            onClick={() => setStage('wireframe')}
            className={cn(
              'min-h-[32px] rounded-[var(--radius-xs)] border px-2.5 text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
              stage === 'wireframe'
                ? 'border-[var(--color-charcoal)] bg-[var(--color-charcoal)] text-white'
                : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
            )}
          >
            Wireframe
          </button>
          <button
            type="button"
            aria-pressed={stage === 'system'}
            onClick={() => setStage('system')}
            className={cn(
              'min-h-[32px] rounded-[var(--radius-xs)] border px-2.5 text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
              stage === 'system'
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
            )}
          >
            Polished UI
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4">
        {stage === 'wireframe' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-dashed border-[var(--color-border-strong)] pb-2.5">
              <div className="h-3 w-24 rounded border border-dashed border-[var(--color-slate)]" />
              <div className="h-6 w-16 rounded border border-dashed border-[var(--color-slate)]" />
            </div>
            <div className="rounded border border-dashed border-[var(--color-border-strong)] bg-white/70 p-3">
              <div className="h-3 w-36 rounded bg-[var(--color-border-strong)]" />
              <div className="mt-2 h-2 w-full rounded bg-[var(--color-border)]" />
              <div className="mt-1.5 h-2 w-4/5 rounded bg-[var(--color-border)]" />
              <div className="mt-3 flex gap-2">
                <div className="h-7 w-24 rounded border border-dashed border-[var(--color-slate)]" />
                <div className="h-7 w-20 rounded border border-dashed border-[var(--color-border-strong)]" />
              </div>
            </div>
            <p className="font-mono text-[11px] text-[var(--color-muted)]">
              Stage 01 · Hierarchy, user flow &amp; spacing grid
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
              <span className="text-xs font-semibold text-[var(--color-charcoal)]">
                Workspace Tokens
              </span>
              <span className="rounded-[var(--radius-pill)] bg-[var(--color-primary-light)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-primary-deep)]">
                WCAG AA
              </span>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-3.5 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-charcoal)]">
                <Laptop className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Actionable Component States</span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--color-slate)]">
                Typography, contrast, focus rings, and responsive breakpoints aligned 1:1 with code.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3 py-1 text-[11px] font-medium text-white">
                  Primary CTA
                </span>
                <span className="rounded-[var(--radius-xs)] border border-[var(--color-primary)] bg-white px-3 py-1 text-[11px] font-medium text-[var(--color-primary)]">
                  Secondary
                </span>
              </div>
            </div>
            <p className="font-mono text-[11px] text-[var(--color-primary)]">
              Stage 02 · Tokens, interactive states &amp; developer handoff
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
