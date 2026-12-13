'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BrainCircuit,
  Code2,
  Layers,
  Rocket,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { arrryFastTransition, resolveTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const pipelineStages = [
  { id: 'idea', label: 'Idea', detail: 'Problem & Strategy', icon: Sparkles },
  { id: 'design', label: 'Design', detail: 'UX & Systems', icon: Layers },
  { id: 'code', label: 'Code', detail: 'Full-Stack & AI', icon: Code2 },
  { id: 'product', label: 'Product', detail: 'Web, Mobile & API', icon: Workflow },
  { id: 'impact', label: 'Impact', detail: 'Launch & Scale', icon: Rocket },
] as const;

export function HeroVisual() {
  const prefersReducedMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const timer = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % pipelineStages.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  const current = pipelineStages[activeStage];

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      {/* Subtle Brand Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 120, 98, 0.14) 0%, rgba(255, 255, 255, 0) 70%)',
        }}
      />

      {/* Main Architectural System Frame */}
      <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
        {/* Top System Bar */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--color-slate)]">
              ARRRY Engineering System
            </span>
          </div>
          <span className="rounded-[var(--radius-pill)] bg-[var(--color-primary-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--color-primary)]">
            {current.label} → Active
          </span>
        </div>

        {/* Orbital Transformation Canvas */}
        <div className="relative my-5 flex min-h-[250px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 sm:min-h-[280px]">
          {/* Decorative SVG Orbital Rings & Connectors */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 260"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <ellipse
              cx="210"
              cy="130"
              rx="172"
              ry="92"
              stroke="#CBD3D1"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <ellipse
              cx="210"
              cy="130"
              rx="116"
              ry="62"
              stroke="#007862"
              strokeOpacity="0.28"
              strokeWidth="1.25"
            />
            <line
              x1="48"
              y1="130"
              x2="372"
              y2="130"
              stroke="#E5E9E8"
              strokeWidth="1"
            />
            <line
              x1="210"
              y1="30"
              x2="210"
              y2="230"
              stroke="#E5E9E8"
              strokeWidth="1"
            />
            {/* Animated Signal Dot along Inner Orbit */}
            {!prefersReducedMotion && (
              <motion.circle
                r="4"
                fill="#007862"
                initial={{ cx: 94, cy: 130 }}
                animate={{
                  cx: [94, 210, 326, 210, 94],
                  cy: [130, 68, 130, 192, 130],
                }}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            )}
          </svg>

          {/* Satellite Nodes (Desktop / Tablet visual layout) */}
          <div className="relative z-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-3 sm:items-center sm:gap-4">
            {/* Left Node: Strategy & AI */}
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[var(--color-charcoal)]">
                  AI &amp; Logic
                </span>
              </div>
              <p className="mt-2 font-mono text-[11px] text-[var(--color-muted)]">
                LLM · RAG · APIs
              </p>
            </div>

            {/* Center Core: ARRRY Product Hub */}
            <div className="col-span-2 order-first flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-success-border)] bg-white px-4 py-4 shadow-[var(--shadow-elevated)] sm:col-span-1 sm:order-none">
              <Logo variant="mark" size="md" priority />
              <span className="mt-2 text-xs font-semibold tracking-tight text-[var(--color-charcoal)]">
                Your Idea, Our Code
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={current.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -3 }}
                  transition={resolveTransition(arrryFastTransition, prefersReducedMotion)}
                  className="mt-0.5 text-[11px] text-[var(--color-primary)]"
                >
                  {current.detail}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Right Node: Digital Product Output */}
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-charcoal)] p-3 text-white shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-charcoal-deep)] text-[var(--color-primary-on-dark)]">
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium">Production</span>
              </div>
              <p className="mt-2 font-mono text-[11px] text-[var(--color-muted-on-dark)]">
                Web · Mobile · Cloud
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Stage Selector: IDEA -> DESIGN -> CODE -> PRODUCT -> IMPACT */}
        <div
          role="group"
          aria-label="ARRRY Delivery Lifecycle"
          className="grid grid-cols-5 gap-1 sm:gap-1.5"
        >
          {pipelineStages.map((stage, index) => {
            const Icon = stage.icon;
            const isSelected = index === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveStage(index)}
                className={cn(
                  'flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-1 rounded-[var(--radius-xs)] border px-1 py-2 text-center transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] sm:px-1.5',
                  isSelected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-slate)] hover:bg-[var(--color-soft-white)] hover:text-[var(--color-charcoal)]',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-medium leading-none sm:text-[11px]">
                  {stage.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
