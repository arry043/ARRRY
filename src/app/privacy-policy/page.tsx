import Link from 'next/link';
import { createPageMetadata } from '@/lib/metadata';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';

export const metadata = createPageMetadata({
  title: 'Privacy Policy',
  description:
    'How ARRRY handles project inquiry information, third-party delivery services, and website privacy.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <Section
        surface="soft"
        spacing="md"
        bordered
      >
        <Container size="prose">
          <Badge variant="primary" className="mb-4">
            Legal
          </Badge>
          <h1 className="text-display-md text-[var(--color-charcoal)]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            How ARRRY collects, uses, and protects information submitted through
            our website project inquiry form.
          </p>
        </Container>
      </Section>

      <Section surface="white" spacing="lg">
        <Container size="prose">
          <div className="space-y-8 text-sm leading-relaxed text-[var(--color-slate)]">
            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                When you submit a project inquiry on{' '}
                <Link
                  href="/contact"
                  className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
                >
                  /contact
                </Link>
                , we collect only the details you provide: your full name,
                mandatory email address, optional phone number (normalized to
                international E.164 format if provided), selected service
                category, project description, and optional budget range or
                expected timeline.
              </p>
            </div>

            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                2. Purpose of Collection &amp; Storage
              </h2>
              <p className="mt-2">
                We store your inquiry and related project correspondence
                securely in our PostgreSQL database (hosted on Supabase) solely
                to evaluate your project requirements, respond to your inquiry
                from <span className="font-mono">contact@arrry.in</span>, and
                manage client follow-ups. We never automatically subscribe
                visitors to marketing emails and never sell your contact
                information to third parties.
              </p>
            </div>

            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                3. Delivery, Retention &amp; Abuse-Prevention Providers
              </h2>
              <p className="mt-2">
                Submitted inquiries are validated on our server and processed
                using configured transactional email infrastructure (Resend) for
                owner notifications and replies. Where enabled in production,
                Cloudflare Turnstile is used on the contact form to prevent
                automated spam. Inquiry records are retained only as long as
                needed for active project evaluation, correspondence history,
                and legitimate business recordkeeping, and may be archived or
                permanently deleted upon request.
              </p>
            </div>

            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                4. Resources Directory, Analytics &amp; Affiliate Links
              </h2>
              <p className="mt-2">
                When enabled, ARRRY Resources records first-party aggregate
                resource view events and outbound link click events (such as
                CTA placement, UTM campaign tags, and referrer hostname) without
                third-party advertising pixels, cross-site tracking cookies, or
                raw IP storage in analytics tables. Operational rate limiting
                uses hashed network identifiers temporarily to prevent abuse.
                Outbound links lead to third-party websites governed by their
                own privacy policies; see our{' '}
                <Link
                  href="/disclosure"
                  className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
                >
                  Affiliate Disclosure
                </Link>
                .
              </p>
            </div>

            <div>
              <h2 className="text-heading-sm text-[var(--color-charcoal)]">
                5. Data Minimization &amp; Requests
              </h2>
              <p className="mt-2">
                Please avoid submitting sensitive personal records, passwords, or
                payment information through the inquiry form. If you would like
                to update or request deletion of an inquiry you previously
                submitted, please reach out through our{' '}
                <Link
                  href="/contact"
                  className="font-medium text-[var(--color-primary)] underline-offset-2 hover:underline"
                >
                  project inquiry page
                </Link>
                .
              </p>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
