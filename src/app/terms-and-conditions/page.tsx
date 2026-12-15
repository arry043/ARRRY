import Link from 'next/link';
import { createPageMetadata } from '@/lib/metadata';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';

export const metadata = createPageMetadata({
  title: 'Terms & Conditions',
  description:
    'Terms governing the use of the ARRRY website, informational content, interactive demonstrations, and project inquiries.',
  path: '/terms-and-conditions',
});

export default function TermsAndConditionsPage() {
  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <Section surface="soft" spacing="md" bordered>
        <Container size="prose">
          <Badge variant="primary" className="mb-4">
            Legal
          </Badge>
          <h1 className="text-display-md text-[var(--color-charcoal)]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            Terms governing access to and use of the ARRRY website, technical
            articles, and interactive demonstrations.
          </p>
        </Container>
      </Section>

      <Section surface="white" spacing="lg">
        <Container size="prose">
          <div className="space-y-8 text-sm leading-relaxed text-[var(--color-slate)]">
            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                1. Informational Purpose
              </h2>
              <p className="mt-2">
                Content published on this website—including service descriptions,
                engineering articles, and illustrative demonstrations—is
                provided for general informational purposes and does not
                constitute a binding commercial offer or service-level
                agreement.
              </p>
            </div>

            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                2. Interactive Demonstrations
              </h2>
              <p className="mt-2">
                Interactive product previews on this website use simulated,
                deterministic sample data to illustrate software capabilities.
                They do not connect to live client systems or external
                production databases.
              </p>
            </div>

            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                3. Intellectual Property
              </h2>
              <p className="mt-2">
                The ARRRY name, brand marks, visual design, and original written
                and illustrated content remain the property of ARRRY unless
                otherwise noted.
              </p>
            </div>

            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                4. Project Inquiries &amp; Contact
              </h2>
              <p className="mt-2">
                Submitting an inquiry via{' '}
                <Link
                  href="/contact"
                  className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
                >
                  /contact
                </Link>{' '}
                initiates an exploratory conversation and does not establish a
                client-vendor relationship until a separate written agreement is
                executed. See our{' '}
                <Link
                  href="/privacy-policy"
                  className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
                >
                  Privacy Policy
                </Link>{' '}
                for details on how inquiry data is handled.
              </p>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
