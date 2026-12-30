import { Suspense } from 'react';
import { ShieldCheck, Workflow } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { createWebPageJsonLd } from '@/lib/structured-data';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ContactForm } from '@/components/contact/ContactForm';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';

export const metadata = createPageMetadata({
  title: 'Contact & Project Inquiry',
  description:
    'Share your software idea, requirements, and goals with ARRRY to start a project conversation.',
  path: '/contact',
});

function ContactFormFallback() {
  return (
    <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 sm:p-8">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}

export default function ContactPage() {
  const jsonLd = createWebPageJsonLd({
    type: 'ContactPage',
    name: 'Contact & Project Inquiry',
    description:
      'Share your software idea, requirements, and goals with ARRRY to start a project conversation.',
    path: '/contact',
  });

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Contact Hero */}
      <Section
        surface="white"
        spacing="lg"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <div className="max-w-2xl">
            <Badge variant="status" className="mb-5">
              PROJECT INQUIRY
            </Badge>
            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              Let&apos;s Talk About Your Project.
            </h1>
            <p className="mt-5 text-body-lg text-[var(--color-slate)]">
              Share what you are planning to build, automate, or modernize. Tell
              us about your goals and requirements so we can review the right
              technical approach together.
            </p>
          </div>
        </Container>
      </Section>

      {/* Form & Guidance */}
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <Suspense fallback={<ContactFormFallback />}>
                <ContactForm />
              </Suspense>
            </div>

            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-charcoal)]">
                  <Workflow
                    className="h-4 w-4 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  <span>What Happens Next</span>
                </div>
                <ol className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--color-slate)]">
                  <li>
                    <strong className="font-medium text-[var(--color-charcoal)]">
                      01 · Requirement Review:
                    </strong>{' '}
                    We review your scope, service area, and technical context.
                  </li>
                  <li>
                    <strong className="font-medium text-[var(--color-charcoal)]">
                      02 · Discovery Conversation:
                    </strong>{' '}
                    We clarify user goals, integrations, and constraints together.
                  </li>
                  <li>
                    <strong className="font-medium text-[var(--color-charcoal)]">
                      03 · Architecture &amp; Plan:
                    </strong>{' '}
                    We outline a realistic phased approach before build starts.
                  </li>
                </ol>
              </div>

              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-6 text-white">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary-on-dark)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Data Minimization</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted-on-dark)]">
                  This form collects only your name, email address, optional
                  phone number, project description, and optional scope
                  preferences to review and respond to your inquiry. Your
                  submission is stored securely in our inquiry database and
                  never used for marketing lists. Please do not include
                  passwords, payment details, or sensitive personal records.
                </p>
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </main>
  );
}
