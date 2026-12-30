import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { CatalogImportCard } from '@/components/admin/resources/CatalogImportCard';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminResourceImportPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Import Starter Resources"
        description="Idempotent draft-first import of the 15 researched developer resources."
      />
      <CatalogImportCard />
    </div>
  );
}
