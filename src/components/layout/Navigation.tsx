'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Container } from '@/components/layout/Container';
import { Logo } from '@/components/shared/Logo';

export interface NavDropdownItem {
  label: string;
  description?: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
  children?: NavDropdownItem[];
}

export interface NavigationProps {
  items: NavItem[];
  actions?: ReactNode;
  className?: string;
}

export function Navigation({ items, actions, className }: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header
      ref={navRef}
      className={cn(
        'sticky top-0 z-[var(--z-nav)] w-full border-b border-[var(--color-border)] bg-white/95 backdrop-blur-md',
        className,
      )}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="ARRRY Home"
            className="inline-flex items-center gap-2.5 rounded-[var(--radius-xs)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <Logo variant="full" size="md" priority />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            {items.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isOpen = openDropdown === item.label;

              if (!hasChildren) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={item.active ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-10 items-center rounded-[var(--radius-xs)] px-3 text-nav transition-colors duration-[var(--duration-fast)]',
                      item.active
                        ? 'text-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                        : 'text-[var(--color-slate)] hover:text-[var(--color-primary)] hover:bg-[var(--color-soft-white)]',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div key={item.label} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                    className={cn(
                      'inline-flex h-10 items-center gap-1 rounded-[var(--radius-xs)] px-3 text-nav cursor-pointer transition-colors duration-[var(--duration-fast)]',
                      isOpen || item.active
                        ? 'text-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                        : 'text-[var(--color-slate)] hover:text-[var(--color-primary)] hover:bg-[var(--color-soft-white)]',
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        'h-3.5 w-3.5 transition-transform duration-[var(--duration-fast)]',
                        isOpen && 'rotate-180',
                      )}
                    />
                  </button>

                  {isOpen && item.children && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full mt-2 w-72 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-2 shadow-[var(--shadow-dropdown)]"
                    >
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          href={child.href}
                          role="menuitem"
                          onClick={() => setOpenDropdown(null)}
                          className="flex flex-col gap-0.5 rounded-[var(--radius-xs)] px-3 py-2.5 transition-colors hover:bg-[var(--color-primary-subtle)]"
                        >
                          <span className="text-sm font-medium text-[var(--color-charcoal)]">
                            {child.label}
                          </span>
                          {child.description && (
                            <span className="text-xs text-[var(--color-slate)]">
                              {child.description}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2.5">{actions}</div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border)] text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-[var(--color-border)] py-4 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {items.map((item) => (
                <div key={item.label} className="flex flex-col">
                  <Link
                    href={item.href}
                    aria-current={item.active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex min-h-[44px] items-center justify-between rounded-[var(--radius-xs)] px-3 text-sm font-medium',
                      item.active
                        ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                        : 'text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]',
                    )}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <div className="ml-3 flex flex-col border-l border-[var(--color-border)] pl-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex min-h-[40px] items-center text-sm text-[var(--color-slate)] hover:text-[var(--color-primary)]"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {actions && (
              <div className="mt-4 flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
                {actions}
              </div>
            )}
          </nav>
        )}
      </Container>
    </header>
  );
}
