import type { Metadata } from 'next';
import { getPublicDirectoryData } from '@/lib/resources/public-queries';
import { buildDirectoryMetadata } from '@/lib/resources/seo';
import {
  createBreadcrumbListJsonLd,
  createCollectionPageJsonLd,
  createItemListJsonLd,
  serializeJsonLd,
} from '@/lib/structured-data';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { StatePanel } from '@/components/ui/StatePanel';
import { ResourcesDirectoryClient } from '@/components/resources/ResourcesDirectoryClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);
  const page = Math.max(1, Number(str('page')) || 1);
  const hasFilters = Boolean(
    str('q')?.trim() ||
      (str('category') && str('category') !== 'all') ||
      (str('pricing') && str('pricing') !== 'all') ||
      (str('experience') && str('experience') !== 'all') ||
      str('opensource') === 'true' ||
      (str('sort') && str('sort') !== 'recommended'),
  );

  return buildDirectoryMetadata({
    basePath: '/resources',
    title: 'Developer Resources & Recommended Tools',
    description:
      'Explore developer tools, AI platforms, cloud hosting services and practical resources curated by ARRRY.',
    page,
    hasFilters,
  });
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);
  const page = Math.max(1, Number(str('page')) || 1);

  const result = await getPublicDirectoryData({
    q: str('q'),
    categorySlug: str('category'),
    pricing: str('pricing'),
    experience: str('experience'),
    openSourceOnly: str('opensource') === 'true',
    sort: str('sort'),
    page,
  });

  const jsonLd =
    result.status === 'ok'
      ? [
          createCollectionPageJsonLd({
            name: 'Developer Resources & Recommended Tools',
            description:
              'Explore developer tools, AI platforms, cloud hosting services and practical resources curated by ARRRY.',
            path: page > 1 ? `/resources?page=${page}` : '/resources',
          }),
          createBreadcrumbListJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
          ]),
          ...(result.items.length > 0
            ? [
                createItemListJsonLd(
                  result.items.map((r) => ({
                    name: r.title,
                    path: `/resources/${r.slug}`,
                    description: r.tagline || r.summary,
                  })),
                ),
              ]
            : []),
        ]
      : null;

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      )}
      <Section
        surface="white"
        spacing="lg"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <div className="max-w-3xl">
            <Badge variant="status" className="mb-5">
              RESOURCES
            </Badge>
            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              Tools I Trust.
              <br />
              Resources I Recommend.
            </h1>
            <p className="mt-5 text-body-lg text-[var(--color-slate)]">
              A curated collection of developer tools, AI platforms, hosting
              services and resources to help you build better digital products.
            </p>
          </div>
        </Container>
      </Section>

      <Section surface="soft" spacing="lg" bordered>
        <Container>
          {result.status === 'disabled' ? (
            <StatePanel
              variant="empty"
              title="New resources are being prepared"
              description="Check back soon for tools, platforms and recommendations."
            />
          ) : result.status === 'unavailable' ? (
            <StatePanel
              variant="error"
              title="Resources temporarily unavailable"
              description="Unable to load the resource directory right now. Please try again shortly."
            />
          ) : (
            <ResourcesDirectoryClient
              basePath="/resources"
              featured={result.featured}
              items={result.items}
              total={result.total}
              categories={result.categories}
              activeCategory={null}
              currentPage={page}
              affiliateLinksEnabled={result.affiliateLinksEnabled}
              analyticsEnabled={result.analyticsEnabled}
            />
          )}
        </Container>
      </Section>
    </main>
  );
}
