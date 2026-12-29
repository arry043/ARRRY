import Link from 'next/link';
import { ArrowRight, Check, ChevronRight, X } from 'lucide-react';
import { siteConfig } from '@/config/site';
import {
  BILLING_INTERVAL_LABELS,
  EXPERIENCE_DESCRIPTIONS,
  EXPERIENCE_LABELS,
  PRICING_LABELS,
} from '@/lib/resources/schema';
import type {
  PublicResourceFull,
  PublicResourceSummary,
} from '@/lib/resources/public-queries';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { BlogArticleCard } from '@/components/blog/BlogArticleCard';
import { ProjectCard } from '@/components/work/ProjectCard';
import { AffiliateDisclosure } from './AffiliateDisclosure';
import { ExternalResourceLink } from './ExternalResourceLink';
import { ResourceCard } from './ResourceCard';
import { ResourceShareActions } from './ResourceShareActions';
import { ResourceViewTracker } from './ResourceViewTracker';
import { SafeMarkdown } from './SafeMarkdown';

function formatDisplayDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeZone: 'Asia/Kolkata',
  }).format(d);
}

export function ResourceDetailView({
  resource,
  relatedResources,
  analyticsEnabled,
  utm,
}: {
  resource: PublicResourceFull;
  relatedResources: readonly PublicResourceSummary[];
  analyticsEnabled: boolean;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
  };
}) {
  const canonicalUrl = new URL(`/resources/${resource.slug}`, siteConfig.url).toString();
  const expLabel =
    EXPERIENCE_LABELS[resource.experienceLevel as keyof typeof EXPERIENCE_LABELS] ??
    resource.experienceLevel;
  const expDesc =
    EXPERIENCE_DESCRIPTIONS[resource.experienceLevel as keyof typeof EXPERIENCE_DESCRIPTIONS];
  const pricingLabel =
    PRICING_LABELS[resource.pricingModel as keyof typeof PRICING_LABELS] ??
    resource.pricingModel;
  const reviewedDate = formatDisplayDate(resource.lastReviewedAt);
  const priceCheckedDate = formatDisplayDate(resource.pricingCheckedAt);

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <ResourceViewTracker
        resourceId={resource.id}
        pageType="detail"
        analyticsEnabled={analyticsEnabled}
        utm={utm}
      />

      {/* 1 & 2. Breadcrumbs & Product Header */}
      <Section surface="soft" spacing="md" bordered>
        <Container size="narrow">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--color-slate)]">
              <li>
                <Link href="/" className="hover:text-[var(--color-primary)]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
              </li>
              <li>
                <Link href="/resources" className="hover:text-[var(--color-primary)]">
                  Resources
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
              </li>
              <li>
                <Link
                  href={`/resources/category/${resource.categorySlug}`}
                  className="hover:text-[var(--color-primary)]"
                >
                  {resource.categoryName}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
              </li>
              <li aria-current="page" className="font-medium text-[var(--color-charcoal)]">
                {resource.title}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              {resource.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resource.logoUrl}
                  alt={resource.logoAlt ?? `${resource.title} logo`}
                  width={64}
                  height={64}
                  className="h-16 w-16 shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white object-contain p-1.5"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white font-mono text-lg font-semibold text-[var(--color-primary)]"
                >
                  {resource.title.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{resource.categoryName}</Badge>
                  <Badge variant="neutral">{pricingLabel}</Badge>
                  <Badge variant="status">{expLabel}</Badge>
                  {resource.licenseType && (
                    <Badge variant="neutral">{resource.licenseType}</Badge>
                  )}
                </div>

                <h1 className="mt-3 text-display-md text-[var(--color-charcoal)]">
                  {resource.title}
                </h1>
                {resource.tagline && (
                  <p className="mt-2 text-body-md text-[var(--color-slate)]">
                    {resource.tagline}
                  </p>
                )}
                {reviewedDate && (
                  <p className="mt-2 font-mono text-xs text-[var(--color-muted)]">
                    Last reviewed: {reviewedDate}
                  </p>
                )}
              </div>
            </div>

            {resource.primaryLink && (
              <div className="shrink-0">
                <ExternalResourceLink
                  resourceId={resource.id}
                  resourceSlug={resource.slug}
                  linkId={resource.primaryLink.linkId}
                  linkType={resource.primaryLink.linkType}
                  destinationUrl={resource.primaryLink.destinationUrl}
                  label={resource.primaryLink.label}
                  isAffiliate={resource.primaryLink.isAffiliate}
                  trackingMode={resource.primaryLink.trackingMode}
                  analyticsEnabled={analyticsEnabled}
                  placement="resource_hero"
                  utm={utm}
                  variant="primary"
                  size="lg"
                />
              </div>
            )}
          </div>

          {resource.primaryLink?.isAffiliate && (
            <div className="mt-6">
              <AffiliateDisclosure variant="detail" />
            </div>
          )}
        </Container>
      </Section>

      {/* Editorial Body */}
      <Section surface="white" spacing="lg">
        <Container size="narrow" className="space-y-10">
          {resource.coverImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resource.coverImageUrl}
              alt={resource.coverImageAlt ?? resource.title}
              className="max-h-[420px] w-full rounded-[var(--radius-lg)] border border-[var(--color-border)] object-cover"
            />
          )}

          {/* 3. Product Overview */}
          {resource.summary && (
            <section aria-labelledby="res-overview-heading" className="space-y-2">
              <h2 id="res-overview-heading" className="text-heading-sm text-[var(--color-charcoal)]">
                Overview
              </h2>
              <p className="text-base leading-relaxed text-[var(--color-slate)]">
                {resource.summary}
              </p>
            </section>
          )}

          {/* 4. Personal Recommendation & Experience */}
          {(resource.personalRecommendation || expDesc) && (
            <section
              aria-labelledby="res-rec-heading"
              className="rounded-[var(--radius-lg)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="res-rec-heading" className="text-base font-semibold text-[var(--color-primary-deep)]">
                  ARRRY Recommendation
                </h2>
                <Badge variant="primary">{expLabel}</Badge>
              </div>
              {resource.personalRecommendation && (
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-charcoal)]">
                  {resource.personalRecommendation}
                </p>
              )}
              {(expDesc || resource.experienceNote) && (
                <p className="mt-3 text-xs text-[var(--color-slate)]">
                  {expDesc}
                  {resource.experienceNote ? ` ${resource.experienceNote}` : ''}
                </p>
              )}
            </section>
          )}

          {/* Full Review Markdown */}
          {resource.reviewBody && (
            <section aria-labelledby="res-review-heading" className="space-y-3">
              <h2 id="res-review-heading" className="text-heading-sm text-[var(--color-charcoal)]">
                Editorial Review
              </h2>
              <SafeMarkdown content={resource.reviewBody} />
            </section>
          )}

          {/* 5 & 6. Best For / Think Twice If */}
          {(resource.bestFor.length > 0 || resource.thinkTwiceIf.length > 0) && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {resource.bestFor.length > 0 && (
                <Card variant="standard" padding="md">
                  <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
                    Best For
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--color-slate)]">
                    {resource.bestFor.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              {resource.thinkTwiceIf.length > 0 && (
                <Card variant="standard" padding="md">
                  <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
                    Think Twice If
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--color-slate)]">
                    {resource.thinkTwiceIf.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}

          {/* 7. Key Features */}
          {resource.keyFeatures.length > 0 && (
            <section aria-labelledby="res-features-heading" className="space-y-3">
              <h2 id="res-features-heading" className="text-heading-sm text-[var(--color-charcoal)]">
                Key Features
              </h2>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {resource.keyFeatures.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3.5 py-2.5 text-sm text-[var(--color-charcoal)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 8. Pros & Limitations */}
          {(resource.pros.length > 0 || resource.cons.length > 0) && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {resource.pros.length > 0 && (
                <Card variant="standard" padding="md">
                  <h2 className="text-base font-semibold text-[var(--color-primary)]">
                    Strengths
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--color-slate)]">
                    {resource.pros.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              {resource.cons.length > 0 && (
                <Card variant="standard" padding="md">
                  <h2 className="text-base font-semibold text-[var(--color-danger)]">
                    Limitations
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--color-slate)]">
                    {resource.cons.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-danger)]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}

          {/* 9. Pricing */}
          <Card variant="standard" padding="md" className="space-y-3 bg-[var(--color-soft-white)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
                Pricing &amp; Licensing
              </h2>
              <div className="flex gap-2">
                <Badge variant="neutral">{pricingLabel}</Badge>
                {resource.licenseType && <Badge variant="neutral">{resource.licenseType}</Badge>}
              </div>
            </div>

            {resource.startingPrice !== null && resource.pricingCurrency && (
              <p className="font-mono text-lg font-semibold text-[var(--color-charcoal)]">
                {resource.pricingCurrency} {resource.startingPrice.toLocaleString('en-IN')}
                {resource.billingInterval
                  ? ` · ${BILLING_INTERVAL_LABELS[resource.billingInterval as keyof typeof BILLING_INTERVAL_LABELS] ?? resource.billingInterval}`
                  : ''}
              </p>
            )}
            {resource.pricingNote && (
              <p className="text-sm text-[var(--color-slate)]">{resource.pricingNote}</p>
            )}
            <p className="text-xs text-[var(--color-muted)]">
              {priceCheckedDate ? `Verified on ${priceCheckedDate}. ` : ''}
              Pricing and plans may change; confirm current terms on the official website.
            </p>
          </Card>

          {/* 10. Practical Use Cases */}
          {resource.practicalUseCases.length > 0 && (
            <section aria-labelledby="res-cases-heading" className="space-y-3">
              <h2 id="res-cases-heading" className="text-heading-sm text-[var(--color-charcoal)]">
                Practical Use Cases
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--color-slate)]">
                {resource.practicalUseCases.map((uc) => (
                  <li key={uc}>{uc}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Secondary Links & Sharing */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-6">
            <div className="flex flex-wrap gap-2">
              {resource.secondaryLinks.map((lnk) => (
                <ExternalResourceLink
                  key={lnk.linkId}
                  resourceId={resource.id}
                  resourceSlug={resource.slug}
                  linkId={lnk.linkId}
                  linkType={lnk.linkType}
                  destinationUrl={lnk.destinationUrl}
                  label={lnk.label}
                  isAffiliate={lnk.isAffiliate}
                  trackingMode={lnk.trackingMode}
                  analyticsEnabled={analyticsEnabled}
                  placement="resource_pricing"
                  utm={utm}
                  variant="outline"
                  size="sm"
                />
              ))}
            </div>
            <ResourceShareActions canonicalUrl={canonicalUrl} title={resource.title} />
          </div>
        </Container>
      </Section>

      {/* 11. Related ARRRY Projects (Phase-11) */}
      {resource.relatedProjects.length > 0 && (
        <Section surface="soft" spacing="md" bordered>
          <Container>
            <h2 className="mb-6 text-heading-md text-[var(--color-charcoal)]">
              Related ARRRY Projects
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {resource.relatedProjects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 12. Related Blog Posts (Phase-11) */}
      {resource.relatedArticles.length > 0 && (
        <Section surface="white" spacing="md" bordered>
          <Container>
            <h2 className="mb-6 text-heading-md text-[var(--color-charcoal)]">
              Learn more with ARRRY
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {resource.relatedArticles.map((article) => (
                <BlogArticleCard key={article.id} article={article} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* Related ARRRY Services (Phase-11) */}
      {resource.relatedServices.length > 0 && (
        <Section surface="soft" spacing="md" bordered>
          <Container size="narrow">
            <h2 className="text-heading-sm text-[var(--color-charcoal)]">
              Need help implementing this technology?
            </h2>
            <p className="mt-1 text-sm text-[var(--color-slate)]">
              Explore related ARRRY engineering services.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {resource.relatedServices.map((svc) => (
                <ButtonLink
                  key={svc.slug}
                  href={svc.route}
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {svc.title}
                </ButtonLink>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 13. Related Resources */}
      {relatedResources.length > 0 && (
        <Section surface="white" spacing="lg" bordered>
          <Container>
            <h2 className="mb-6 text-heading-md text-[var(--color-charcoal)]">
              Related Resources
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedResources.map((rel) => (
                <ResourceCard
                  key={rel.id}
                  resource={rel}
                  analyticsEnabled={analyticsEnabled}
                  placement="related_resource"
                  utm={utm}
                />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 14 & 15. Final Recommendation CTA */}
      {resource.primaryLink && (
        <Section surface="charcoal-deep" spacing="md" className="text-white">
          <Container size="narrow" className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-heading-sm text-white">
                Explore {resource.title}
              </h2>
              {resource.primaryLink.isAffiliate && (
                <p className="mt-1 text-xs text-[var(--color-muted-on-dark)]">
                  Affiliate link ·{' '}
                  <Link href="/disclosure" className="underline">
                    Disclosure
                  </Link>
                </p>
              )}
            </div>
            <ExternalResourceLink
              resourceId={resource.id}
              resourceSlug={resource.slug}
              linkId={resource.primaryLink.linkId}
              linkType={resource.primaryLink.linkType}
              destinationUrl={resource.primaryLink.destinationUrl}
              label={resource.primaryLink.label}
              isAffiliate={resource.primaryLink.isAffiliate}
              trackingMode={resource.primaryLink.trackingMode}
              analyticsEnabled={analyticsEnabled}
              placement="resource_footer"
              utm={utm}
              variant="primary"
              size="lg"
            />
          </Container>
        </Section>
      )}
    </main>
  );
}
