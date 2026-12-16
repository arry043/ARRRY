import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { brand } from '@/config/brand';
import { siteConfig } from '@/config/site';
import { ctaLinks, footerNavigation } from '@/config/navigation';
import { Container } from '@/components/layout/Container';
import { Logo } from '@/components/shared/Logo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] text-white">
      <Container>
        <div className="grid grid-cols-1 gap-10 py-14 sm:py-16 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="ARRRY — Home"
              className="inline-flex items-center rounded-[var(--radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-on-dark)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-charcoal-deep)]"
            >
              <Logo variant="full" surface="dark" size="md" priority />
            </Link>
            <p className="mt-4 text-sm font-medium text-[var(--color-primary-on-dark)]">
              {brand.tagline}
            </p>
            <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[var(--color-muted-on-dark)]">
              Building intelligent software, digital products, and technology
              solutions that move businesses forward.
            </p>
            <p className="mt-4 text-sm"><a href={siteConfig.sameAs[0]} rel="me noopener noreferrer" className="font-medium text-white underline">ARRRY on GitHub</a>a></p>
            <div className="mt-6">
              <Link
                href={ctaLinks.primary.href}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] px-4 text-sm font-medium text-white transition-colors hover:border-[var(--color-primary-on-dark)] hover:text-[var(--color-primary-on-dark)]"
              >
                <span>{ctaLinks.primary.label}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
            {/* Company */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                Company
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {footerNavigation.company.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--color-muted-on-dark)] transition-colors hover:text-[var(--color-primary-on-dark)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services (All 10) */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                Services
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {footerNavigation.services.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--color-muted-on-dark)] transition-colors hover:text-[var(--color-primary-on-dark)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Explore */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                Explore
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {footerNavigation.explore.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--color-muted-on-dark)] transition-colors hover:text-[var(--color-primary-on-dark)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[var(--color-border-dark)] py-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[var(--color-muted-on-dark)]">
            &copy; {brand.name} {currentYear}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {footerNavigation.legal.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs text-[var(--color-muted-on-dark)] transition-colors hover:text-[var(--color-primary-on-dark)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
