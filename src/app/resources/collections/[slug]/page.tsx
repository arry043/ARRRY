import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { EngagementViewTracker } from '@/components/resources/EngagementViewTracker';
import { Badge } from '@/components/ui/Badge';
import { getPublicCollectionBySlug } from '@/lib/server/public-v2';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicCollectionBySlug(slug);
  if (!data) return { title: 'Collection Not Found | ARRRY' };

  const title = data.collection.seo_title || `${data.collection.title} | ARRRY`;
  const description =
    data.collection.seo_description || data.collection.description || 'Curated developer resource collection.';

  return {
    title,
    description,
    alternates: { canonical: `https://arrry.in/resources/collections/${data.collection.slug}` },
  };
}

export default async function PublicCollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicCollectionBySlug(slug);
  if (!data) notFound();

  const { collection, items } = data;
  const { analyticsEnabled } = getResourcesFeatureConfig();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <EngagementViewTracker
        eventType="collection_view"
        entityId={collection.id ?? ''}
        analyticsEnabled={analyticsEnabled}
      />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--color-muted)]">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/resources" className="hover:underline">Resources</Link>
        <span className="mx-2">/</span>
        <Link href="/resources/collections" className="hover:underline">Collections</Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--color-charcoal)]">{collection.title}</span>
      </nav>

      <header className="border-b border-[var(--color-border)] pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-charcoal)] sm:text-4xl">
          {collection.title}
        </h1>
        {collection.subtitle && (
          <p className="mt-2 text-lg text-[var(--color-slate)]">{collection.subtitle}</p>
        )}
        {collection.description && (
          <p className="mt-3 text-sm text-[var(--color-slate)]">{collection.description}</p>
        )}
      </header>

      <section className="mt-8 space-y-4">
        {items.map((item, idx) => (
          <article
            key={item.id}
            className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/resources/${item.slug}`}
                className="text-lg font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-primary)]"
              >
                {idx + 1}. {item.title}
              </Link>
              <div className="flex items-center gap-2">
                <Badge variant="neutral">{item.experienceLevel.replace(/_/g, ' ')}</Badge>
                <Badge variant="primary">{item.pricingModel}</Badge>
              </div>
            </div>
            {item.tagline && (
              <p className="mt-1 text-sm text-[var(--color-slate)]">{item.tagline}</p>
            )}
            {item.editorialNote && (
              <p className="mt-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3 text-sm text-[var(--color-charcoal)]">
                {item.editorialNote}
              </p>
            )}
          </article>
        ))}
      </section>

      <footer className="mt-10 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-muted)]">
        Recommendations are editorially independent. Read our{' '}
        <Link href="/disclosure" className="text-[var(--color-primary)] underline">
          Affiliate Disclosure
        </Link>.
      </footer>
    </main>
  );
}
