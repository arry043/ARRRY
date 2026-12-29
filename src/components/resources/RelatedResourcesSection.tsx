'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { PublicResourceSummary } from '@/lib/resources/public-queries';
import { EXPERIENCE_LABELS, PRICING_LABELS } from '@/lib/resources/schema';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function RelatedResourcesSection({
  contentType,
  slug,
  heading,
  subheading,
}: {
  contentType: 'blog' | 'project' | 'service';
  slug: string;
  heading: string;
  subheading?: string;
}) {
  const [resources, setResources] = useState<PublicResourceSummary[]>([]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    fetch(`/api/resources/related?${contentType}=${encodeURIComponent(slug)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok?: boolean; resources?: PublicResourceSummary[] } | null) => {
        if (!cancelled && json?.ok && Array.isArray(json.resources)) {
          setResources(json.resources);
        }
      })
      .catch(() => {
        // Degrade gracefully when offline/unavailable
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [contentType, slug]);

  if (resources.length === 0) {
    return null;
  }

  return (
    <Section surface="white" spacing="md" bordered>
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="status">Recommended Resources</Badge>
            <h2 className="mt-2 text-heading-md text-[var(--color-charcoal)]">
              {heading}
            </h2>
            {subheading && (
              <p className="mt-1 text-sm text-[var(--color-slate)]">{subheading}</p>
            )}
          </div>
          <Link
            href="/resources"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
          >
            <span>Explore Resources</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((res) => (
            <Card
              key={res.id}
              variant="interactive"
              padding="md"
              className="flex flex-col justify-between bg-white"
            >
              <div>
                <div className="flex items-start gap-3">
                  {res.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={res.logoUrl}
                      alt={res.logoAlt ?? `${res.title} logo`}
                      width={36}
                      height={36}
                      className="h-9 w-9 shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border)] object-contain p-0.5"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] font-mono text-xs font-semibold text-[var(--color-primary)]"
                    >
                      {res.title.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-[var(--color-charcoal)]">
                      {res.title}
                    </h3>
                    <span className="text-xs text-[var(--color-muted)]">
                      {res.categoryName}
                    </span>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-[var(--color-slate)]">
                  {res.tagline || res.summary}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="neutral">
                    {PRICING_LABELS[res.pricingModel as keyof typeof PRICING_LABELS] ?? res.pricingModel}
                  </Badge>
                  <Badge variant="status">
                    {EXPERIENCE_LABELS[res.experienceLevel as keyof typeof EXPERIENCE_LABELS] ?? res.experienceLevel}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                <Link
                  href={`/resources/${res.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
                >
                  <span>Explore resource</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  );
}
