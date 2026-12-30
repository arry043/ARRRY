import { notFound } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { CollectionEditorForm } from '@/components/admin/collections/CollectionEditorForm';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function EditAdminCollectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: collection }, { data: members }, { data: resources }] = await Promise.all([
    supabase.from('resource_collections').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('collection_resources')
      .select('resource_id, editorial_note, sort_order, is_featured')
      .eq('collection_id', id)
      .order('sort_order', { ascending: true }),
    supabase.from('resources').select('id, title, slug, status').order('title', { ascending: true }),
  ]);

  if (!collection) notFound();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Edit: ${collection.title}`}
        description="Manage collection metadata, curated resource ordering, and publication status."
      />
      <CollectionEditorForm
        initial={{
          id: collection.id,
          title: collection.title,
          slug: collection.slug,
          subtitle: collection.subtitle,
          description: collection.description,
          introduction: collection.introduction,
          status: collection.status,
          isFeatured: collection.is_featured,
          sortOrder: collection.sort_order,
          publishedAt: collection.published_at,
          seoTitle: collection.seo_title,
          seoDescription: collection.seo_description,
        }}
        availableResources={resources ?? []}
        initialMembers={(members ?? []).map((m) => ({
          resourceId: m.resource_id,
          editorialNote: m.editorial_note ?? '',
          sortOrder: m.sort_order,
          isFeatured: m.is_featured,
        }))}
      />
    </div>
  );
}
