import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  EXPERIENCE_LABELS,
  PRICING_LABELS,
} from '@/lib/resources/schema';
import type { PublicResourceSummary } from '@/lib/resources/public-queries';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { AffiliateDisclosure } from './AffiliateDisclosure';
import { ExternalResourceLink } from './ExternalResourceLink';

export function ResourceCard({
  resource,
  analyticsEnabled,
  placement = 'directory_card',
  utm,
}: {
  resource: PublicResourceSummary;
  analyticsEnabled: boolean;
  placement?: string;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
  };
}) {
  const experienceLabel =
    EXPERIENCE_LABELS[resource.experienceLevel as keyof typeof EXPERIENCE_LABELS] ??
    resource.experienceLevel;
  const pricingLabel =
    PRICING_LABELS[resource.pricingModel as keyof typeof PRICING_LABELS] ??
    resource.pricingModel;

  return (
    <Card
      variant="interactive"
      padding="md"
      className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] bg-white"
    >
      <div>
        {/* Top Row: Logo, Title, Category */}
        <div className="flex items-start gap-3">
          {resource.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resource.logoUrl}
              alt=""
              aria-hidden="true"
              width={44}
              height={44}
              loading="lazy"
              decoding="async"
              className="h-11 w-11 shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white object-contain p-1"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] font-mono text-sm font-semibold text-[var(--color-primary)]"
            >
              {resource.title.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold text-[var(--color-charcoal)]">
              <Link
                href={`/resources/${resource.slug}`}
                className="transition-colors hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:underline"
              >
                {resource.title}
              </Link>
            </h3>
            <Link
              href={`/resources/category/${resource.categorySlug}`}
              className="text-xs font-medium text-[var(--color-primary)] hover:underline"
            >
              {resource.categoryName}
            </Link>
          </div>
        </div>

        {/* Body */}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--color-slate)]">
          {resource.tagline || resource.summary}
        </p>

        {/* Supporting Badges */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Badge variant="neutral">{pricingLabel}</Badge>
          <Badge variant="status">{experienceLabel}</Badge>
          {resource.licenseType && (
            <Badge variant="neutral">{resource.licenseType}</Badge>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="mt-5 space-y-2.5 border-t border-[var(--color-border)] pt-4">
        {resource.primaryLink?.isAffiliate && (
          <div>
            <AffiliateDisclosure variant="card" />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={`/resources/${resource.slug}`}
            className="inline-flex min-h-[36px] items-center gap-1 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
          >
            <span>Read review</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          {resource.primaryLink && (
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
              placement={placement}
              utm={utm}
              variant="outline"
              size="sm"
            />
          )}
        </div>
      </div>
    </Card>
  );
}
