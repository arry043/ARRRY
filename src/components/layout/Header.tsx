'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { ctaLinks, primaryNavLinks } from '@/config/navigation';
import { isRouteActive } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { Container } from '@/components/layout/Container';
import { MobileNavigation } from '@/components/layout/MobileNavigation';
import { ServicesMegaMenu } from '@/components/layout/ServicesMegaMenu';
import { Logo } from '@/components/shared/Logo';
import { ButtonLink } from '@/components/ui/ButtonLink';

export function Header() {
  const pathname = usePathname() ?? '/';
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHoverAtRef = useRef<number>(0);

  // Close mega menu on route change
  useEffect(() => {
    setMegaMenuOpen(false);
  }, [pathname]);

  // Close mega menu on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaMenuOpen(false);
      }
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, []);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleServicesMouseEnter = () => {
    clearHoverTimer();
    if (!megaMenuOpen) {
      openedByHoverAtRef.current = Date.now();
    }
    setMegaMenuOpen(true);
  };

  const handleServicesMouseLeave = () => {
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 120);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-[var(--z-nav)] w-full border-b border-[var(--color-border)] bg-white/95 backdrop-blur-md"
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link
            href="/"
            aria-label="ARRRY — Home"
            className="inline-flex shrink-0 items-center rounded-[var(--radius-xs)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
          >
            <Logo variant="full" size="md" priority />
          </Link>

          {/* Center: Desktop Primary Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {primaryNavLinks.map((item) => {
              const active = isRouteActive(pathname, item.href);

              if (item.hasMegaMenu) {
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={handleServicesMouseEnter}
                    onMouseLeave={handleServicesMouseLeave}
                  >
                    <button
                      type="button"
                      aria-expanded={megaMenuOpen}
                      aria-haspopup="true"
                      onClick={() => {
                        if (Date.now() - openedByHoverAtRef.current < 400) {
                          setMegaMenuOpen(true);
                          return;
                        }
                        setMegaMenuOpen((prev) => !prev);
                      }}
                      className={cn(
                        'inline-flex h-10 items-center gap-1 rounded-[var(--radius-xs)] px-3.5 text-nav cursor-pointer transition-colors duration-[var(--duration-fast)]',
                        megaMenuOpen || active
                          ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                          : 'text-[var(--color-slate)] hover:bg-[var(--color-soft-white)] hover:text-[var(--color-primary)]',
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          'h-3.5 w-3.5 transition-transform duration-[var(--duration-fast)]',
                          megaMenuOpen && 'rotate-180',
                        )}
                      />
                    </button>

                    <ServicesMegaMenu
                      open={megaMenuOpen}
                      pathname={pathname}
                      onClose={() => setMegaMenuOpen(false)}
                    />
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-10 items-center rounded-[var(--radius-xs)] px-3.5 text-nav transition-colors duration-[var(--duration-fast)]',
                    active
                      ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                      : 'text-[var(--color-slate)] hover:bg-[var(--color-soft-white)] hover:text-[var(--color-primary)]',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Desktop Primary CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <ButtonLink
              href={ctaLinks.primary.href}
              variant="primary"
              size="md"
              rightIcon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
            >
              {ctaLinks.primary.label}
            </ButtonLink>
          </div>

          {/* Mobile Menu Trigger & Drawer */}
          <MobileNavigation pathname={pathname} />
        </div>
      </Container>
    </header>
  );
}
