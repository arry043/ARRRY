import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { primaryNavItems } from '@/config/navigation';
import { Container } from '@/components/layout/Container';
import { Navigation } from '@/components/layout/Navigation';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { StatePanel } from '@/components/ui/StatePanel';

export interface PageScaffoldProps {
  title: string;
  description: string;
  sectionLabel: string;
  phaseNote?: string;
  backHref?: string;
  backLabel?: string;
  children?: ReactNode;
}

export function PageScaffold({
  title,
  description,
  sectionLabel,
  phaseNote = 'Phase 02 Route Foundation — Content scheduled for upcoming phase.',
  backHref = '/',
  backLabel = 'Back to Overview',
  children,
}: PageScaffoldProps) {
  return (
    <div className="min-h-screen bg-white text-[var(--color-charcoal)]">
      <Navigation
        items={primaryNavItems}
        actions={
          <Link
            href="/contact"
            className="inline-flex h-9 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            Start a Project
          </Link>
        }
      />
      <main>
        <Section surface="soft" spacing="md" bordered>
          <Container>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <Badge variant="primary">{sectionLabel}</Badge>
              <Link
                href={backHref}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-slate)] hover:text-[var(--color-primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {backLabel}
              </Link>
            </div>
            <h1 className="text-display-md text-[var(--color-charcoal)]">{title}</h1>
            <p className="mt-3 max-w-2xl text-body-md text-[var(--color-slate)]">
              {description}
            </p>
          </Container>
        </Section>

        <Section surface="white" spacing="md">
          <Container>
            {children ?? (
              <StatePanel
                variant="empty"
                title={title}
                description={phaseNote}
              />
            )}
          </Container>
        </Section>
      </main>
    </div>
  );
}
