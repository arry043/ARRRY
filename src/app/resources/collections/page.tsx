import Link from 'next/link';
import type { Metadata } from 'next';
import { Layers3 } from 'lucide-react';
import { StatePanel } from '@/components/ui/StatePanel';
import { listPublicCollections } from '@/lib/server/public-v2';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Curated Resource Collections | ARRRY',
  description: 'Curated stacks of developer tools, hosting platforms, and practical software curated by ARRRY.',
  alternates: { canonical: 'https://arrry.in/resources/collections' },
};

export default async function PublicCollectionsPage() {
  const collections = await listPublicCollections();

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--color-muted)]">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/resources" className="hover:underline">Resources</Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--color-charcoal)]">Collections</span>
      </nav>

      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-charcoal)] sm:text-4xl">
          Curated Collections
        </h1>
        <p className="mt-3 text-base text-[var(--color-slate)]">
          Focused toolkits organized by stack, workflow, and stage of product development.
        </p>
      </header>

      {collections.length === 0 ? (
        <div className="mt-10">
          <StatePanel
            variant="empty"
            title="Collections are being prepared"
            description="Curated tool collections will appear here once published."
          />
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <Link
              key={c.id}
              href={`/resources/collections/${c.slug}`}
              className="group rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 transition-colors hover:border-[var(--color-primary)]"
            >
              <div className="flex items-center justify-between">
                <Layers3 className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-0.5 font-mono text-xs text-[var(--color-slate)]">
                  {c.resourceCount} {c.resourceCount === 1 ? 'tool' : 'tools'}
                </span>
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[var(--color-charcoal)] group-hover:text-[var(--color-primary)]">
                {c.title}
              </h2>
              {c.description && (
                <p className="mt-2 text-sm text-[var(--color-slate)] line-clamp-3">{c.description}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
