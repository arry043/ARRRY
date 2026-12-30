import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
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
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);
  const page = Math.max(1, Number(str('page')) || 1);
  const hasFilters = Boolean(
    str('q')?.trim() ||
      (str('pricing') && str('pricing') !== 'all') ||
      (str('experience') && str('experience') !== 'all') ||
      str('opensource') === 'true' ||
      (str('sort') && str('sort') !== 'recommended'),
  );

  const result = await getPublicDirectoryData({ categorySlug: slug });
  if (result.status !== 'ok' || !result.activeCategory) {
    return buildDirectoryMetadata({
      basePath: `/resources/category/${slug}`,
      title: 'Resources Category',
      description: 'Curated developer tools and platform recommendations by ARRRY.',
      noIndex: true,
    } as Parameters<typeof buildDirectoryMetadata>[0]);
  }
  return buildDirectoryMetadata({
    basePath: `/resources/category/${result.activeCategory.slug}`,
    title: `${result.activeCategory.name} Tools & Resources`,
    description:
      result.activeCategory.description ||
      `Curated ${result.activeCategory.name} tools and recommendations by ARRRY.`,
    page,
    hasFilters,
    ogQuery: `category=${encodeURIComponent(result.activeCategory.slug)}`,
  });
}

export default async function ResourceCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);
  const page = Math.max(1, Number(str('page')) || 1);

  const result = await getPublicDirectoryData({
    categorySlug: slug,
    q: str('q'),
    pricing: str('pricing'),
    experience: str('experience'),
    openSourceOnly: str('opensource') === 'true',
    sort: str('sort'),
    page,
  });

  if (result.status === 'ok' && !result.activeCategory) {
    notFound();
  }

  const jsonLd =
    result.status === 'ok' && result.activeCategory
      ? [
          createCollectionPageJsonLd({
            name: `${result.activeCategory.name} Tools & Resources`,
            description:
              result.activeCategory.description ||
              `Curated ${result.activeCategory.name} tools and recommendations by ARRRY.`,
            path:
              page > 1
                ? `/resources/category/${result.activeCategory.slug}?page=${page}`
                : `/resources/category/${result.activeCategory.slug}`,
          }),
          createBreadcrumbListJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            {
              name: result.activeCategory.name,
              path: `/resources/category/${result.activeCategory.slug}`,
            },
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
        spacing="md"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <nav aria-label="Breadcrumb" className="mb-5">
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
              <li aria-current="page" className="font-medium text-[var(--color-charcoal)]">
                {result.status === 'ok' && result.activeCategory
                  ? result.activeCategory.name
                  : slug}
              </li>
            </ol>
          </nav>

          <Badge variant="primary" className="mb-3">
            Category
          </Badge>
          <h1 className="text-display-md text-[var(--color-charcoal)]">
            {result.status === 'ok' && result.activeCategory
              ? result.activeCategory.name
              : 'Resources Category'}
          </h1>
          {result.status === 'ok' && result.activeCategory?.description && (
            <p className="mt-3 max-w-2xl text-body-md text-[var(--color-slate)]">
              {result.activeCategory.description}
            </p>
          )}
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
              title="Category temporarily unavailable"
              description="Unable to load resources right now. Please try again shortly."
            />
          ) : (
            <ResourcesDirectoryClient
              basePath={`/resources/category/${slug}`}
              featured={[]}
              items={result.items}
              total={result.total}
              categories={result.categories}
              activeCategory={result.activeCategory}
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
