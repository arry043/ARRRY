import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { CollectionEditorForm } from '@/components/admin/collections/CollectionEditorForm';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function NewAdminCollectionPage() {
  const { supabase } = await requireAdmin();
  const { data: resources } = await supabase
    .from('resources')
    .select('id, title, slug, status')
    .order('title', { ascending: true });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="New Collection"
        description="Assemble a curated resource collection."
      />
      <CollectionEditorForm
        availableResources={resources ?? []}
        initialMembers={[]}
      />
    </div>
  );
}
