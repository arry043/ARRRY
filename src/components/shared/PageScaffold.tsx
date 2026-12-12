import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Container } from '@/components/layout/Container';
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
    <main className="bg-white text-[var(--color-charcoal)]">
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
  );
}
