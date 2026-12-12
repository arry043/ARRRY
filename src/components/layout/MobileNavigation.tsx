'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { brand } from '@/config/brand';
import { ctaLinks, primaryNavLinks } from '@/config/navigation';
import { serviceCategories } from '@/config/services';
import { isRouteActive } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/shared/Logo';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';

export interface MobileNavigationProps {
  pathname: string;
}

export function MobileNavigation({ pathname }: MobileNavigationProps) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close drawer automatically on route changes (including back/forward navigation)
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Background scroll lock + Escape key + focus management
  useEffect(() => {
    if (open) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false);
        }
      };
      document.addEventListener('keydown', handleKeyDown);

      prevOpenRef.current = true;
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (prevOpenRef.current) {
      prevOpenRef.current = false;
      triggerRef.current?.focus();
    }
    return undefined;
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="mobile-navigation-drawer"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white text-[var(--color-charcoal)] transition-colors hover:bg-[var(--color-soft-white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <>
                {/* Backdrop */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 z-[var(--z-overlay)] bg-[var(--color-charcoal-deep)]/45 backdrop-blur-[2px]"
                />

                {/* Drawer */}
                <motion.div
                  id="mobile-navigation-drawer"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Mobile Navigation"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed inset-y-0 right-0 z-[var(--z-modal)] flex w-full max-w-sm flex-col bg-white shadow-[var(--shadow-modal)]"
                >
              {/* Drawer Header */}
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--color-border)] px-4 sm:px-6">
                <Link
                  href="/"
                  aria-label="ARRRY — Home"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center rounded-[var(--radius-xs)]"
                >
                  <Logo variant="full" size="md" />
                </Link>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Drawer Scrollable Links */}
              <nav
                aria-label="Mobile Primary Navigation"
                className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
              >
                <ul className="flex flex-col gap-1">
                  {primaryNavLinks.map((item) => {
                    const active = isRouteActive(pathname, item.href);

                    if (item.hasMegaMenu) {
                      return (
                        <li key={item.label} className="flex flex-col">
                          <button
                            type="button"
                            aria-expanded={servicesExpanded}
                            aria-controls="mobile-services-accordion"
                            onClick={() => setServicesExpanded((prev) => !prev)}
                            className={cn(
                              'flex min-h-[48px] w-full items-center justify-between rounded-[var(--radius-xs)] px-3 text-base font-medium transition-colors cursor-pointer',
                              active
                                ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                                : 'text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]',
                            )}
                          >
                            <span>{item.label}</span>
                            <ChevronDown
                              aria-hidden="true"
                              className={cn(
                                'h-4 w-4 text-[var(--color-slate)] transition-transform duration-[var(--duration-fast)]',
                                servicesExpanded && 'rotate-180 text-[var(--color-primary)]',
                              )}
                            />
                          </button>

                          {servicesExpanded && (
                            <div
                              id="mobile-services-accordion"
                              className="mt-1 ml-3 flex flex-col gap-0.5 border-l border-[var(--color-border)] pl-3 pb-2"
                            >
                              {serviceCategories.map((service) => {
                                const serviceHref = `/services/${service.slug}`;
                                const serviceActive = isRouteActive(pathname, serviceHref);
                                return (
                                  <Link
                                    key={service.slug}
                                    href={serviceHref}
                                    onClick={() => setOpen(false)}
                                    aria-current={serviceActive ? 'page' : undefined}
                                    className={cn(
                                      'flex min-h-[42px] items-center justify-between gap-2 rounded-[var(--radius-xs)] px-2.5 text-sm transition-colors',
                                      serviceActive
                                        ? 'bg-[var(--color-primary-subtle)] font-medium text-[var(--color-primary)]'
                                        : 'text-[var(--color-slate)] hover:bg-[var(--color-soft-white)] hover:text-[var(--color-charcoal)]',
                                    )}
                                  >
                                    <span>{service.title}</span>
                                    {service.isCore && (
                                      <Badge variant="primary" className="text-[10px]">
                                        Core
                                      </Badge>
                                    )}
                                  </Link>
                                );
                              })}
                              <Link
                                href={ctaLinks.secondary.href}
                                onClick={() => setOpen(false)}
                                className="mt-1 flex min-h-[42px] items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-sm font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary-subtle)]"
                              >
                                <span>{ctaLinks.secondary.label}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          )}
                        </li>
                      );
                    }

                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex min-h-[48px] items-center rounded-[var(--radius-xs)] px-3 text-base font-medium transition-colors',
                            active
                              ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                              : 'text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]',
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Drawer Footer CTA */}
              <div className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-soft-white)] px-4 py-5 sm:px-6">
                <ButtonLink
                  href={ctaLinks.primary.href}
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => setOpen(false)}
                  rightIcon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                >
                  {ctaLinks.primary.label}
                </ButtonLink>
                <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
                  {brand.tagline}
                </p>
              </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
