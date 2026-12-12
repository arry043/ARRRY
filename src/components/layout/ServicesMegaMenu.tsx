'use client';

import type { ComponentType } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BrainCircuit,
  Cloud,
  Code2,
  Cpu,
  Globe,
  LifeBuoy,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Workflow,
} from 'lucide-react';
import { serviceCategories } from '@/config/services';
import { ctaLinks } from '@/config/navigation';
import { isRouteActive } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

const serviceIconMap: Record<string, ComponentType<{ className?: string }>> = {
  'ai-machine-learning': BrainCircuit,
  'web-development': Globe,
  'mobile-app-development': Smartphone,
  'custom-software': Cpu,
  'ui-ux-design': Palette,
  'cloud-devops': Cloud,
  'backend-api-engineering': Server,
  automation: Workflow,
  'cybersecurity-qa': ShieldCheck,
  'maintenance-support': LifeBuoy,
};

export interface ServicesMegaMenuProps {
  open: boolean;
  pathname: string;
  onClose: () => void;
}

export function ServicesMegaMenu({
  open,
  pathname,
  onClose,
}: ServicesMegaMenuProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="region"
          aria-label="Services Menu"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-1/2 top-full z-[var(--z-overlay)] mt-2 w-[min(720px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-dropdown)]"
        >
          <div className="px-5 pt-4 pb-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Explore Our Services
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 px-3 pb-3">
            {serviceCategories.map((service) => {
              const Icon = serviceIconMap[service.slug] ?? Code2;
              const href = `/services/${service.slug}`;
              const active = isRouteActive(pathname, href);

              return (
                <Link
                  key={service.slug}
                  href={href}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group flex items-start gap-3 rounded-[var(--radius-md)] p-2.5 transition-colors duration-[var(--duration-fast)]',
                    active
                      ? 'bg-[var(--color-primary-subtle)]'
                      : 'hover:bg-[var(--color-soft-white)]',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border transition-colors',
                      active
                        ? 'border-[var(--color-success-border)] bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                        : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-charcoal)] group-hover:border-[var(--color-success-border)] group-hover:bg-[var(--color-primary-light)] group-hover:text-[var(--color-primary)]',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          'truncate text-sm font-medium',
                          active
                            ? 'text-[var(--color-primary)]'
                            : 'text-[var(--color-charcoal)] group-hover:text-[var(--color-primary)]',
                        )}
                      >
                        {service.title}
                      </span>
                      {service.isCore && (
                        <Badge variant="primary" className="px-1.5 py-0 text-[10px] leading-4">
                          Core
                        </Badge>
                      )}
                    </span>
                    <span className="mt-0.5 line-clamp-1 block text-xs text-[var(--color-slate)]">
                      {service.shortDescription}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-soft-white)] px-5 py-3">
            <Link
              href={ctaLinks.secondary.href}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
            >
              <span>{ctaLinks.secondary.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={ctaLinks.primary.href}
              onClick={onClose}
              className="text-xs font-medium text-[var(--color-slate)] hover:text-[var(--color-charcoal)]"
            >
              Need a custom solution? {ctaLinks.primary.label} →
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
