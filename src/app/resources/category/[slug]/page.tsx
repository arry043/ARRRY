import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { getPublicDirectoryData } from '@/lib/resources/public-queries';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { StatePanel } from '@/components/ui/StatePanel';
import { ResourcesDirectoryClient } from '@/components/resources/ResourcesDirectoryClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getPublicDirectoryData({ categorySlug: slug });
  if (result.status !== 'ok' || !result.activeCategory) {
    return createPageMetadata({
      title: 'Resources Category',
      path: `/resources/category/${slug}`,
    });
  }
  return createPageMetadata({
    title: `${result.activeCategory.name} Resources`,
    description:
      result.activeCategory.description ||
      `Curated ${result.activeCategory.name} tools and recommendations by ARRRY.`,
    path: `/resources/category/${result.activeCategory.slug}`,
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

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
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
