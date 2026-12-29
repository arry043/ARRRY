import Link from 'next/link';
import { createPageMetadata } from '@/lib/metadata';
import { disclosureContent } from '@/content/disclosure';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';

export const metadata = createPageMetadata({
  title: 'Affiliate Disclosure',
  description:
    'Transparent information about ARRRY affiliate links, editorial independence, experience labels, and external recommendations.',
  path: '/disclosure',
});

export default function DisclosurePage() {
  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <Section surface="soft" spacing="md" bordered>
        <Container size="prose">
          <Badge variant="primary" className="mb-4">
            {disclosureContent.badge}
          </Badge>
          <h1 className="text-display-md text-[var(--color-charcoal)]">
            {disclosureContent.title}
          </h1>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            {disclosureContent.subtitle}
          </p>
          <p className="mt-2 font-mono text-xs text-[var(--color-muted)]">
            Last updated: {disclosureContent.lastUpdated}
          </p>
        </Container>
      </Section>

      <Section surface="white" spacing="lg">
        <Container size="prose">
          <div className="space-y-8 text-sm leading-relaxed text-[var(--color-slate)]">
            <div className="rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-4 text-[var(--color-charcoal)]">
              <p className="font-medium">{disclosureContent.intro}</p>
            </div>

            {disclosureContent.sections.map((section) => (
              <div key={section.heading}>
                <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                  {section.heading}
                </h2>
                <p className="mt-2">{section.body}</p>
              </div>
            ))}

            <div className="border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-muted)]">
              Questions or corrections? Visit{' '}
              <Link
                href="/contact"
                className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
              >
                /contact
              </Link>{' '}
              or browse{' '}
              <Link
                href="/resources"
                className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
              >
                /resources
              </Link>
              .
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
