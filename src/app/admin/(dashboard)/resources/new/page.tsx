import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { ResourceEditorForm } from '@/components/admin/resources/ResourceEditorForm';
import { getAvailableRelatedContentOptions } from '@/lib/content/related-content-options';
import { listAdminCategoriesWithCounts } from '@/lib/server/admin-categories';

export const dynamic = 'force-dynamic';

export default async function NewResourcePage() {
  const [categories, relatedOptions] = await Promise.all([
    listAdminCategoriesWithCounts(),
    Promise.resolve(getAvailableRelatedContentOptions()),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Add resource"
        description="Create a new recommendation, review, or ARRRY product listing."
      />
      <ResourceEditorForm
        mode="create"
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          is_active: c.is_active,
        }))}
        relatedOptions={relatedOptions}
      />
    </div>
  );
}
