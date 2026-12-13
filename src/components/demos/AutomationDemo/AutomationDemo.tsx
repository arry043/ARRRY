'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, Check, Play, RotateCcw, Workflow } from 'lucide-react';
import { automationNodes } from './automation-demo-data';
import {
  DemoContainer,
  DemoStatus,
  DemoToolbar,
} from '@/components/demos/shared/DemoPrimitives';
import { cn } from '@/lib/utils';

type RunState = 'idle' | 'running' | 'completed' | 'failed';

export function AutomationDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState<number>(1);
  const [runState, setRunState] = useState<RunState>('idle');
  const [simulateFailure, setSimulateFailure] = useState<boolean>(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const triggerWorkflow = () => {
    clearTimers();

    if (prefersReducedMotion) {
      if (simulateFailure) {
        setActiveStep(2);
        setRunState('failed');
      } else {
        setActiveStep(4);
        setRunState('completed');
      }
      return;
    }

    setRunState('running');
    setActiveStep(1);

    const t1 = setTimeout(() => {
      setActiveStep(2);
      if (simulateFailure) {
        setRunState('failed');
      }
    }, 260);

    if (simulateFailure) {
      timersRef.current = [t1];
      return;
    }

    const t2 = setTimeout(() => setActiveStep(3), 540);
    const t3 = setTimeout(() => {
      setActiveStep(4);
      setRunState('completed');
    }, 820);

    timersRef.current = [t1, t2, t3];
  };

  const resetWorkflow = () => {
    clearTimers();
    setActiveStep(1);
    setRunState('idle');
  };

  const progressPct = ((activeStep - 1) / (automationNodes.length - 1)) * 100;

  return (
    <DemoContainer label="Automation Workflow Interactive Demo" surface="light">
      <DemoToolbar
        title="Event Workflow Engine"
        badge="Simulated Demo"
        icon={<Workflow className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />}
        actions={
          <>
            <button
              type="button"
              onClick={triggerWorkflow}
              disabled={runState === 'running'}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3 text-xs font-medium text-white cursor-pointer hover:bg-[var(--color-primary-hover)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>{runState === 'failed' ? 'Retry' : 'Run Workflow'}</span>
            </button>
            <button
              type="button"
              onClick={resetWorkflow}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 text-xs font-medium text-[var(--color-charcoal)] cursor-pointer hover:border-[var(--color-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </>
        }
      />

      {/* Failure Mode Toggle + Status */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 text-xs text-[var(--color-slate)] cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => {
              setSimulateFailure(e.target.checked);
              resetWorkflow();
            }}
            className="h-4 w-4 accent-[var(--color-primary)]"
          />
          <span>Simulate validation failure at Node 02</span>
        </label>

        <DemoStatus
          tone={
            runState === 'completed'
              ? 'success'
              : runState === 'failed'
                ? 'warning'
                : runState === 'running'
                  ? 'running'
                  : 'neutral'
          }
          text={
            runState === 'completed'
              ? 'All 4 nodes completed (sample)'
              : runState === 'failed'
                ? 'Halted at validation gate'
                : runState === 'running'
                  ? 'Executing workflow...'
                  : 'Ready to trigger'
          }
        />
      </div>

      {/* Animated SVG Connection Track (Desktop/Tablet) */}
      <div className="relative mt-4">
        <div
          aria-hidden="true"
          className="mb-2 hidden h-2 w-full overflow-hidden rounded-full bg-[var(--color-soft-white)] sm:block"
        >
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 0.25 }}
            className={cn(
              'h-full rounded-full',
              runState === 'failed' ? 'bg-[var(--color-warning)]' : 'bg-[var(--color-primary)]',
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {automationNodes.map((node) => {
            const isFailedNode = runState === 'failed' && node.step === 2;
            const isActive = !isFailedNode && activeStep >= node.step;

            return (
              <div
                key={node.id}
                className={cn(
                  'rounded-[var(--radius-sm)] border p-3 transition-colors',
                  isFailedNode
                    ? 'border-[var(--color-warning-border)] bg-[var(--color-warning-bg)]'
                    : isActive
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                      : 'border-[var(--color-border)] bg-[var(--color-soft-white)] opacity-75',
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={cn(
                      'font-mono text-[10px] font-semibold',
                      isFailedNode
                        ? 'text-[var(--color-warning)]'
                        : 'text-[var(--color-primary)]',
                    )}
                  >
                    NODE 0{node.step}
                  </span>
                  {isFailedNode ? (
                    <AlertTriangle
                      className="h-3.5 w-3.5 text-[var(--color-warning)]"
                      aria-hidden="true"
                    />
                  ) : isActive ? (
                    <Check
                      className="h-3.5 w-3.5 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
                <p className="mt-1.5 text-xs font-medium text-[var(--color-charcoal)]">
                  {node.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--color-slate)]">
                  {isFailedNode ? 'Missing required field — halted' : node.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </DemoContainer>
  );
}
