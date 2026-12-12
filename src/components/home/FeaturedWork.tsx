import { ArrowRight, FolderGit2, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { IconWrapper } from '@/components/ui/IconWrapper';

export function FeaturedWork() {
  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Selected Work
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              Built for real production constraints
            </h2>
            <p className="mt-3 text-body-md text-[var(--color-slate)]">
              We publish case studies only with verified client approval and
              documented technical architectures—never fabricated claims or
              placeholder metrics.
            </p>
          </div>
          <div className="shrink-0">
            <ButtonLink
              href="/work"
              variant="secondary"
              size="md"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Explore Our Work
            </ButtonLink>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card variant="standard" padding="lg" className="lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <IconWrapper variant="subtle" size="md">
                <FolderGit2 className="h-5 w-5" aria-hidden="true" />
              </IconWrapper>
              <Badge variant="neutral">Portfolio Curation</Badge>
            </div>
            <h3 className="mt-5 text-heading-sm text-[var(--color-charcoal)]">
              Case studies are published upon client approval
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-slate)]">
              Approved project breakdowns, architecture decisions, and live
              screenshots will appear in our Work directory as client
              engagements are cleared for public release. In the meantime, the
              interactive prototypes above and this platform demonstrate our
              frontend, design-system, and engineering standards firsthand.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink
                href="/work"
                variant="outline"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Visit Work Directory
              </ButtonLink>
              <ButtonLink href="/contact" variant="link" size="sm">
                Request a capability walkthrough
              </ButtonLink>
            </div>
          </Card>

          <Card variant="dark" padding="lg" className="lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <IconWrapper variant="dark" size="md">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </IconWrapper>
              <Badge variant="dark" dot>
                Confidentiality First
              </Badge>
            </div>
            <h3 className="mt-5 text-heading-sm text-white">
              Transparent delivery &amp; NDA readiness
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted-on-dark)]">
              Many software engagements involve proprietary workflows, internal
              business tools, and private AI integrations. We respect client
              confidentiality by default and share technical references
              appropriately during project discovery.
            </p>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
