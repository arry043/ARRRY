import Link from 'next/link';
import { brand } from '@/config/brand';
import { siteConfig } from '@/config/site';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

/**
 * Brand & entity disambiguation. Only verifiable identity facts are stated:
 * the spelling, the domain, the tagline and the verified GitHub profile in
 * siteConfig.sameAs. No founding dates, team sizes, client names or metrics
 * are claimed here.
 */
export function BrandIdentitySection() {
  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container>
        <Badge variant="status">Brand Identity</Badge>
        <h2 className="mt-3 text-heading-md text-[var(--color-charcoal)]">
          ARRRY, Spelled A-R-R-R-Y
        </h2>
        <p className="mt-4 max-w-3xl text-body-md text-[var(--color-graphite)]">
          ARRRY is a software development studio. The name is spelled with
          three Rs, A-R-R-R-Y, and is pronounced like the word
          &ldquo;array&rdquo;. ARRRY is not the programming term
          &ldquo;array&rdquo;, and it is not affiliated with any other company
          or product using a similar name. If you are looking for the studio
          behind this website, the spelling and the domain are the reliable
          identifiers.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <h3 className="text-heading-xs text-[var(--color-charcoal)]">
              Official Name
            </h3>
            <p className="mt-2 text-body-sm text-[var(--color-graphite)]">
              {brand.name} — {brand.tagline}. {brand.positioning}.
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="text-heading-xs text-[var(--color-charcoal)]">
              Official Website
            </h3>
            <p className="mt-2 text-body-sm text-[var(--color-graphite)]">
              The canonical home of ARRRY on the web is{' '}
              <Link href="/" className="font-semibold underline">
                arrry.in
              </Link>
              . Services, work and articles published here are the studio
              record.
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="text-heading-xs text-[var(--color-charcoal)]">
              Verified Profiles
            </h3>
            <p className="mt-2 text-body-sm text-[var(--color-graphite)]">
              Profiles verified as belonging to ARRRY are listed here and in
              our structured data. Currently verified:{' '}
              {siteConfig.sameAs.map((url) => (
                <a
                  key={url}
                  href={url}
                  rel="me noopener noreferrer"
                  className="font-semibold underline"
                >
                  GitHub
                </a>
              ))}
              . Accounts using similar names elsewhere are not confirmed as
              ARRRY unless they appear on this page.
            </p>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
