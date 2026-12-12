import { CheckCircle2 } from 'lucide-react';
import { trustIndicators } from '@/content/home';
import { Container } from '@/components/layout/Container';

export function TrustIndicators() {
  return (
    <section
      aria-label="Core Capabilities"
      className="border-b border-[var(--color-border)] bg-[var(--color-soft-white)] py-5"
    >
      <Container>
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 lg:justify-between">
          {trustIndicators.map((indicator) => (
            <li
              key={indicator}
              className="flex items-center gap-2 text-xs font-medium tracking-wide text-[var(--color-charcoal)] sm:text-sm"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <span>{indicator}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
