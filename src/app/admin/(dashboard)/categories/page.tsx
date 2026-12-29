import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { CategoriesManagerClient } from '@/components/admin/categories/CategoriesManagerClient';
import { listAdminCategoriesWithCounts } from '@/lib/server/admin-categories';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const categories = await listAdminCategoriesWithCounts();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Categories"
        description="Organize your resource library with ordered, active categories."
      />
      <CategoriesManagerClient categories={categories} />
    </div>
  );
}
