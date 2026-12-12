import { ArrowRight, FolderGit2, ShieldCheck } from 'lucide-react';
import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { IconWrapper } from '@/components/ui/IconWrapper';

export interface ServiceRelatedWorkProps {
  service: ServicePageData;
}

export function ServiceRelatedWork({ service }: ServiceRelatedWorkProps) {
  return (
    <Section surface="soft" spacing="md" bordered>
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card variant="standard" padding="lg" className="lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <IconWrapper variant="subtle" size="md">
                <FolderGit2 className="h-5 w-5" aria-hidden="true" />
              </IconWrapper>
              <Badge variant="neutral">Verified Portfolio Curation</Badge>
            </div>
            <h2 className="mt-5 text-heading-sm text-[var(--color-charcoal)]">
              {service.shortName} case studies publish only with client approval
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-slate)]">
              We do not display fabricated client names, invented metrics, or
              placeholder case studies. As approved {service.shortName}{' '}
              engagements are cleared for public release in our Work directory,
              they connect here directly.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink
                href="/work"
                variant="outline"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Visit Work Directory
              </ButtonLink>
              <ButtonLink
                href={`/contact?service=${service.slug}`}
                variant="link"
                size="sm"
              >
                Request a {service.shortName} walkthrough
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
              NDA-ready technical references
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted-on-dark)]">
              During project discovery, we walk through relevant architectural
              patterns, live interface demos, and technical capabilities
              matched to your {service.shortName.toLowerCase()} goals.
            </p>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
