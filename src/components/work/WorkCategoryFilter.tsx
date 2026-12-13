'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, FolderGit2, ShieldCheck } from 'lucide-react';
import {
  projectCategoryLabels,
  type ProjectCategoryId,
  type ProjectRecord,
} from '@/content/projects';
import { ProjectCard } from '@/components/work/ProjectCard';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { IconWrapper } from '@/components/ui/IconWrapper';
import { arrryTransition, panelSwitchVariants, resolveTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface WorkCategoryFilterProps {
  projects: readonly ProjectRecord[];
  categories: readonly ProjectCategoryId[];
  initialCategory?: string;
}

export function WorkCategoryFilter({
  projects,
  categories,
  initialCategory = 'all',
}: WorkCategoryFilterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);

  const filtered =
    activeCategory === 'all'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  const handleSelect = (category: string) => {
    setActiveCategory(category);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (category === 'all') {
        url.searchParams.delete('category');
      } else {
        url.searchParams.set('category', category);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  return (
    <div>
      {/* Filter Bar */}
      <div
        role="group"
        aria-label="Filter projects by category"
        className="flex gap-2 overflow-x-auto pb-2"
      >
        <button
          type="button"
          aria-pressed={activeCategory === 'all'}
          onClick={() => handleSelect('all')}
          className={cn(
            'min-h-[40px] shrink-0 rounded-[var(--radius-xs)] border px-3.5 text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
            activeCategory === 'all'
              ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
              : 'border-[var(--color-border)] bg-white text-[var(--color-slate)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-charcoal)]',
          )}
        >
          All Projects ({projects.length})
        </button>

        {categories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelect(cat)}
              className={cn(
                'min-h-[40px] shrink-0 rounded-[var(--radius-xs)] border px-3.5 text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-slate)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-charcoal)]',
              )}
            >
              {projectCategoryLabels[cat]}
            </button>
          );
        })}
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          variants={panelSwitchVariants}
          initial={prefersReducedMotion ? false : 'initial'}
          animate="animate"
          exit={prefersReducedMotion ? undefined : 'exit'}
          transition={resolveTransition(arrryTransition, prefersReducedMotion)}
          className="mt-8"
        >
          {filtered.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-8 text-center">
              <p className="text-base font-medium text-[var(--color-charcoal)]">
                No published projects match this category yet.
              </p>
              <p className="mt-2 text-sm text-[var(--color-slate)]">
                Additional case studies are published only after client approval
                and verification.
              </p>
              <button
                type="button"
                onClick={() => handleSelect('all')}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-[var(--radius-xs)] border border-[var(--color-primary)] px-4 text-xs font-medium text-[var(--color-primary)] cursor-pointer hover:bg-[var(--color-primary-subtle)]"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filtered.map((project, idx) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  featured={idx === 0 && filtered.length === 1}
                  className={idx === 0 && filtered.length === 1 ? 'md:col-span-2' : undefined}
                />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Honest Curation & NDA Note */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card variant="standard" padding="lg" className="lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <IconWrapper variant="subtle" size="md">
              <FolderGit2 className="h-5 w-5" aria-hidden="true" />
            </IconWrapper>
            <Badge variant="neutral">Publication Policy</Badge>
          </div>
          <h3 className="mt-5 text-heading-sm text-[var(--color-charcoal)]">
            Client case studies publish only with verified approval
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-slate)]">
            ARRRY separates internal products from client engagements and never
            publishes fabricated metrics, placeholder logos, or unapproved client
            systems.
          </p>
          <div className="mt-5">
            <ButtonLink
              href="/contact"
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Request a Capability Walkthrough
            </ButtonLink>
          </div>
        </Card>

        <Card variant="dark" padding="lg" className="lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <IconWrapper variant="dark" size="md">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </IconWrapper>
            <Badge variant="dark" dot>
              NDA Ready
            </Badge>
          </div>
          <h3 className="mt-5 text-heading-sm text-white">
            Confidentiality by default
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-on-dark)]">
            Many business tools, internal workflows, and AI integrations operate
            under confidentiality agreements. Relevant technical references can
            be shared appropriately during project discovery.
          </p>
        </Card>
      </div>
    </div>
  );
}
