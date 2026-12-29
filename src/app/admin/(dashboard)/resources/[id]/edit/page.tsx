import { notFound } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { ResourceLinksManager } from '@/components/admin/affiliates/ResourceLinksManager';
import { ResourceEditorForm } from '@/components/admin/resources/ResourceEditorForm';
import { getAvailableRelatedContentOptions } from '@/lib/content/related-content-options';
import {
  listAllAffiliateProgramOptions,
  listResourceLinksForAdmin,
} from '@/lib/server/admin-affiliates';
import { listAdminCategoriesWithCounts } from '@/lib/server/admin-categories';
import { getAdminResourceById } from '@/lib/server/admin-resources';

export const dynamic = 'force-dynamic';

export default async function EditResourcePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [record, categories, relatedOptions, links, programs] = await Promise.all([
    getAdminResourceById(id),
    listAdminCategoriesWithCounts(),
    Promise.resolve(getAvailableRelatedContentOptions()),
    listResourceLinksForAdmin(id),
    listAllAffiliateProgramOptions(),
  ]);

  if (!record) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Edit: ${record.row.title}`}
        description={`/${record.row.slug}`}
      />
      <ResourceEditorForm
        mode="edit"
        initialRow={record.row}
        initialLogoPreviewUrl={record.logoPreviewUrl}
        initialCoverPreviewUrl={record.coverPreviewUrl}
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          is_active: c.is_active,
        }))}
        relatedOptions={relatedOptions}
        linkManagerSlot={
          <ResourceLinksManager
            resourceId={record.row.id}
            links={links}
            programs={programs}
          />
        }
      />
    </div>
  );
}
