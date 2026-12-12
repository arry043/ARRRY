'use client';

import { useState } from 'react';
import {
  Activity,
  Check,
  Cloud,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* 06. Cloud, DevOps & Infrastructure — Build -> Test -> Release -> Monitor   */
/* -------------------------------------------------------------------------- */
const pipelineStages = [
  { id: 'build', label: 'Build', detail: 'TypeScript & Next.js bundle' },
  { id: 'test', label: 'Verify', detail: 'Lint, unit tests & env checks' },
  { id: 'release', label: 'Deploy', detail: 'Preview → Production rollout' },
  { id: 'monitor', label: 'Observe', detail: 'Redacted logs & health checks' },
] as const;

export function CloudDevopsVisual() {
  const [activeStage, setActiveStage] = useState(2);

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <Cloud className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
            CI/CD Deployment Pipeline
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveStage((prev) => (prev + 1) % pipelineStages.length)}
          className="min-h-[30px] rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 text-xs font-medium text-[var(--color-charcoal)] hover:border-[var(--color-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          Step Stage →
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {pipelineStages.map((stage, idx) => {
          const passed = idx <= activeStage;
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={idx === activeStage}
              onClick={() => setActiveStage(idx)}
              className={cn(
                'flex flex-col items-start rounded-[var(--radius-sm)] border p-3 text-left cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                passed
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                  : 'border-[var(--color-border)] bg-[var(--color-soft-white)]',
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-[10px] font-semibold text-[var(--color-primary)]">
                  0{idx + 1}
                </span>
                {passed && (
                  <Check className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                )}
              </div>
              <span className="mt-2 text-xs font-medium text-[var(--color-charcoal)]">
                {stage.label}
              </span>
              <span className="mt-1 text-[11px] leading-snug text-[var(--color-slate)]">
                {stage.detail}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] px-3.5 py-2.5 font-mono text-xs text-white">
        <span className="text-[var(--color-primary-on-dark)]">
          Stage: {pipelineStages[activeStage].label}
        </span>
        <span className="text-[var(--color-muted-on-dark)]">
          {pipelineStages[activeStage].detail}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07. Backend & API Engineering — Request -> Auth -> Logic -> Database       */
/* -------------------------------------------------------------------------- */
const apiEndpoints = [
  {
    id: 'orders',
    method: 'POST',
    path: '/api/v1/orders',
    auth: 'Session + RBAC Verified',
    validation: 'Zod payload validated',
    db: 'PostgreSQL transaction committed',
    status: '201 Created',
  },
  {
    id: 'webhook',
    method: 'POST',
    path: '/api/v1/webhooks/billing',
    auth: 'HMAC Signature Verified',
    validation: 'Idempotency key checked',
    db: 'Account tier updated safely',
    status: '200 OK',
  },
] as const;

export function BackendApiVisual() {
  const [endpointIdx, setEndpointIdx] = useState(0);
  const current = apiEndpoints[endpointIdx];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
            API Request Lifecycle
          </span>
        </div>
        <div className="flex gap-1.5">
          {apiEndpoints.map((ep, idx) => (
            <button
              key={ep.id}
              type="button"
              aria-pressed={idx === endpointIdx}
              onClick={() => setEndpointIdx(idx)}
              className={cn(
                'min-h-[30px] rounded-[var(--radius-xs)] border px-2.5 font-mono text-[11px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                idx === endpointIdx
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
              )}
            >
              {ep.id}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] px-3.5 py-2.5 font-mono text-xs text-white">
          <span>
            <span className="text-[var(--color-primary-on-dark)]">{current.method}</span>{' '}
            {current.path}
          </span>
          <span className="rounded bg-[var(--color-charcoal)] px-2 py-0.5 text-[11px] text-[var(--color-primary-on-dark)]">
            {current.status}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
            <p className="font-mono text-[10px] uppercase text-[var(--color-muted)]">
              01 · Auth Guard
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--color-charcoal)]">
              {current.auth}
            </p>
          </div>
          <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
            <p className="font-mono text-[10px] uppercase text-[var(--color-muted)]">
              02 · Schema Logic
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--color-charcoal)]">
              {current.validation}
            </p>
          </div>
          <div className="rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-3">
            <p className="font-mono text-[10px] uppercase text-[var(--color-primary)]">
              03 · Persistence
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--color-charcoal)]">
              {current.db}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 08. Automation — Trigger -> Condition -> Action -> Review Log              */
/* -------------------------------------------------------------------------- */
const workflowNodes = [
  { step: 1, title: 'Trigger Event', detail: 'Form / Webhook received' },
  { step: 2, title: 'Condition Check', detail: 'Validate rules & duplicates' },
  { step: 3, title: 'Dispatch Action', detail: 'Sync CRM & notify owner' },
  { step: 4, title: 'Audit & Oversight', detail: 'Log run + human review flag' },
] as const;

export function AutomationFlowVisual() {
  const [currentStep, setCurrentStep] = useState(2);

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <Workflow className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
            Event Workflow Preview
          </span>
        </div>

        <div className="flex gap-1.5">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Play className="h-3 w-3" />}
            onClick={() => setCurrentStep((prev) => (prev >= 4 ? 1 : prev + 1))}
          >
            Next Step
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="h-3 w-3" />}
            onClick={() => setCurrentStep(1)}
          >
            Reset
          </Button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {workflowNodes.map((node) => {
          const active = currentStep >= node.step;
          return (
            <div
              key={node.step}
              className={cn(
                'rounded-[var(--radius-sm)] border p-3 transition-colors',
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                  : 'border-[var(--color-border)] bg-[var(--color-soft-white)] opacity-75',
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold text-[var(--color-primary)]">
                  NODE 0{node.step}
                </span>
                {active && (
                  <Check className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                )}
              </div>
              <p className="mt-1.5 text-xs font-medium text-[var(--color-charcoal)]">
                {node.title}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-slate)]">
                {node.detail}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 09. Cybersecurity & QA — Validation Gates & Engineering Checks             */
/* -------------------------------------------------------------------------- */
const qaGates = [
  {
    id: 'functional',
    label: 'Functional & API',
    checks: ['TypeScript strict pass', 'Zod input validation pass', 'Error boundary fallback pass'],
  },
  {
    id: 'security',
    label: 'Security Hygiene',
    checks: ['CSP & HSTS headers set', 'Server-only env boundaries', 'Redacted logger active'],
  },
  {
    id: 'a11y',
    label: 'UI & Accessibility',
    checks: ['Keyboard focus rings verified', 'Zero horizontal overflow', 'Reduced-motion safe'],
  },
] as const;

export function SecurityQaVisual() {
  const [gateIdx, setGateIdx] = useState(0);
  const current = qaGates[gateIdx];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
            Quality &amp; Security Check Gate
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--color-primary)]">
          Engineering QA
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {qaGates.map((gate, idx) => (
          <button
            key={gate.id}
            type="button"
            aria-pressed={idx === gateIdx}
            onClick={() => setGateIdx(idx)}
            className={cn(
              'min-h-[34px] rounded-[var(--radius-xs)] border px-3 text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
              idx === gateIdx
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
            )}
          >
            {gate.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3.5">
        {current.checks.map((item) => (
          <div
            key={item}
            className="flex items-center justify-between rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-3 py-2 text-xs text-[var(--color-charcoal)]"
          >
            <span>{item}</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--color-primary)]">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Verified
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. Maintenance & Support — Monitor -> Detect -> Diagnose -> Improve       */
/* -------------------------------------------------------------------------- */
const maintenancePhases = [
  {
    id: 'monitor',
    label: 'Monitor',
    summary: 'Track build health, dependency advisories, and runtime error logs.',
    action: 'Routine review scheduled',
  },
  {
    id: 'detect',
    label: 'Detect',
    summary: 'Spot outdated packages, UI edge glitches, or slow queries early.',
    action: 'Isolated issue ticket created',
  },
  {
    id: 'diagnose',
    label: 'Diagnose',
    summary: 'Reproduce root cause cleanly in staging with targeted regression tests.',
    action: 'Patch & test branch ready',
  },
  {
    id: 'improve',
    label: 'Improve',
    summary: 'Ship verified fixes, upgrades, and incremental product enhancements.',
    action: 'Clean release deployed',
  },
] as const;

export function MaintenanceCycleVisual() {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const current = maintenancePhases[phaseIdx];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
            Maintenance &amp; Release Cycle
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--color-muted)]">
          Illustrative Flow
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {maintenancePhases.map((phase, idx) => (
          <button
            key={phase.id}
            type="button"
            aria-pressed={idx === phaseIdx}
            onClick={() => setPhaseIdx(idx)}
            className={cn(
              'min-h-[38px] rounded-[var(--radius-xs)] border px-2 text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
              idx === phaseIdx
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]',
            )}
          >
            {phase.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
            0{phaseIdx + 1} · {current.label}
          </span>
          <span className="rounded-[var(--radius-pill)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-primary-deep)]">
            {current.action}
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-charcoal)]">
          {current.summary}
        </p>
      </div>
    </div>
  );
}
