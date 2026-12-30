import Link from 'next/link';
import { Layers3, Plus } from 'lucide-react';
import { CollectionRowActions } from '@/components/admin/collections/CollectionRowActions';
import { ImportInitialCollectionsButton } from '@/components/admin/collections/ImportInitialCollectionsButton';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatePanel } from '@/components/ui/StatePanel';
import { requireAdmin } from '@/lib/server/admin-auth';
import { listAdminCollections } from '@/lib/server/admin-collections';

export const dynamic = 'force-dynamic';

export default async function AdminCollectionsPage() {
  await requireAdmin();
  const collections = await listAdminCollections();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Collections"
        description="Curated resource stacks with custom editorial notes and ordering."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ImportInitialCollectionsButton />
            <ButtonLink href="/admin/collections/new" variant="primary" size="md">
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              New Collection
            </ButtonLink>
          </div>
        }
      />

      {collections.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No collections yet"
          description="Create your first curated stack (for example, My Everyday Developer Stack) to group published resources."
          action={
            <ButtonLink href="/admin/collections/new" variant="primary" size="md">
              Create Collection
            </ButtonLink>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
          <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
            <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-4 py-3">Collection</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Resources</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {collections.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--color-soft-white)]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-medium text-[var(--color-charcoal)]">
                      <Layers3 className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                      <span>{c.title}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-[var(--color-muted)]">/resources/collections/{c.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={c.status === 'published' ? 'success' : 'neutral'}>
                      {c.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums">{c.itemCount}</td>
                  <td className="px-4 py-3">{c.isFeatured ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/collections/${c.id}/edit`}
                        className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                      >
                        Edit
                      </Link>
                      <CollectionRowActions id={c.id} status={c.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
