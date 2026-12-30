import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { CsvImportForm } from '@/components/admin/earnings/CsvImportForm';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function ImportAdminEarningsPage() {
  const { supabase } = await requireAdmin();
  const { data: programs } = await supabase
    .from('affiliate_programs')
    .select('id, name')
    .order('name', { ascending: true });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Import Earnings CSV"
        description="Idempotent CSV import with dry-run validation and duplicate transaction protection."
      />
      <CsvImportForm programs={programs ?? []} />
    </div>
  );
}
