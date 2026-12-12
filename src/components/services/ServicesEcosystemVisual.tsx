'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  BrainCircuit,
  Cloud,
  Cpu,
  Globe,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ecosystemPillars = [
  {
    id: 'ai',
    label: 'Intelligence',
    title: 'AI & Machine Learning',
    detail: 'LLM orchestration, RAG retrieval, and guarded workflow agents.',
    services: ['AI & ML', 'Automation'],
    href: '/services/ai-machine-learning',
    icon: BrainCircuit,
  },
  {
    id: 'apps',
    label: 'Interfaces',
    title: 'Web, Mobile & UX',
    detail: 'Responsive web platforms, mobile apps, and cohesive design systems.',
    services: ['Web Dev', 'Mobile Apps', 'UI/UX'],
    href: '/services/web-development',
    icon: Globe,
  },
  {
    id: 'systems',
    label: 'Core Logic',
    title: 'Custom Systems & APIs',
    detail: 'Tailored internal tools, databases, and third-party API bridges.',
    services: ['Custom Software', 'Backend & APIs'],
    href: '/services/backend-api-engineering',
    icon: Cpu,
  },
  {
    id: 'reliability',
    label: 'Operations',
    title: 'Cloud, QA & Support',
    detail: 'Automated CI/CD, systematic QA checks, and ongoing maintenance.',
    services: ['Cloud & DevOps', 'Cybersecurity & QA', 'Support'],
    href: '/services/cloud-devops',
    icon: Cloud,
  },
] as const;

export function ServicesEcosystemVisual() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const active = ecosystemPillars[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 120, 98, 0.14) 0%, rgba(255, 255, 255, 0) 70%)',
        }}
      />

      <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--color-slate)]">
              ARRRY Technology Ecosystem
            </span>
          </div>
          <span className="rounded-[var(--radius-pill)] bg-[var(--color-primary-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--color-primary)]">
            10 Disciplines
          </span>
        </div>

        {/* Interactive Pillar Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {ecosystemPillars.map((pillar, index) => {
            const Icon = pillar.icon;
            const isSelected = index === activeIndex;
            return (
              <button
                key={pillar.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  'flex flex-col items-start rounded-[var(--radius-md)] border p-3.5 text-left transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  isSelected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] hover:border-[var(--color-border-strong)] hover:bg-white',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border',
                      isSelected
                        ? 'border-[var(--color-success-border)] bg-white text-[var(--color-primary)]'
                        : 'border-[var(--color-border)] bg-white text-[var(--color-charcoal)]',
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                    0{index + 1}
                  </span>
                </div>
                <span className="mt-3 text-sm font-medium text-[var(--color-charcoal)]">
                  {pillar.label}
                </span>
                <span className="mt-0.5 text-xs text-[var(--color-slate)]">
                  {pillar.services.join(' · ')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Pillar Detail Panel */}
        <motion.div
          key={active.id}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-4 text-white"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-charcoal)] text-[var(--color-primary-on-dark)]">
                <ActiveIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-white">{active.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-muted-on-dark)]">
                  {active.detail}
                </p>
              </div>
            </div>
            <Link
              href={active.href}
              aria-label={`Explore ${active.title}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-[var(--color-primary-on-dark)] transition-colors hover:border-[var(--color-primary-on-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-on-dark)]"
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
