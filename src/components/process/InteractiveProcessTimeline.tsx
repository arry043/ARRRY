'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { processTimelineNodes } from '@/content/process';
import { arrryTransition, panelSwitchVariants, resolveTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export function InteractiveProcessTimeline() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const current = processTimelineNodes[activeIndex];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-elevated)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--color-primary)]">
          Interactive Lifecycle Flow
        </span>
        <span className="font-mono text-[11px] text-[var(--color-muted)]">
          Stage 0{activeIndex + 1} of 0{processTimelineNodes.length}
        </span>
      </div>

      {/* Responsive Stage Selector */}
      <div
        role="group"
        aria-label="ARRRY process lifecycle stages"
        className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9"
      >
        {processTimelineNodes.map((node, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={node.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'flex min-h-[44px] flex-col items-center justify-center rounded-[var(--radius-xs)] border px-2 py-2 text-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : idx < activeIndex
                    ? 'border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] text-[var(--color-primary-deep)]'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]',
              )}
            >
              <span className="font-mono text-[10px] opacity-80">
                0{idx + 1}
              </span>
              <span className="mt-0.5 text-[11px] font-medium leading-tight">
                {node.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Stage Detail */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          variants={panelSwitchVariants}
          initial={prefersReducedMotion ? false : 'initial'}
          animate="animate"
          exit={prefersReducedMotion ? undefined : 'exit'}
          transition={resolveTransition(arrryTransition, prefersReducedMotion)}
          className="mt-4 flex flex-col justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-4 text-white sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-mono text-xs text-[var(--color-primary-on-dark)]">
              Stage 0{activeIndex + 1} · {current.label}
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted-on-dark)]">
              {current.detail}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              className="min-h-[34px] rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] px-3 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={activeIndex === processTimelineNodes.length - 1}
              onClick={() =>
                setActiveIndex((prev) =>
                  Math.min(processTimelineNodes.length - 1, prev + 1),
                )
              }
              className="min-h-[34px] rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3 text-xs font-medium text-white disabled:opacity-40 cursor-pointer hover:bg-[var(--color-primary-hover)]"
            >
              Next Stage
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
