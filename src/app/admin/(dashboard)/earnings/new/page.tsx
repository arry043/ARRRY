import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { TransactionForm } from '@/components/admin/earnings/TransactionForm';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function NewAdminEarningPage() {
  const { supabase } = await requireAdmin();
  const [{ data: programs }, { data: resources }] = await Promise.all([
    supabase.from('affiliate_programs').select('id, name').order('name', { ascending: true }),
    supabase.from('resources').select('id, title').order('title', { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Record Affiliate Earning"
        description="Log a verified commission, bonus, adjustment, or reversal in its original currency."
      />
      <TransactionForm programs={programs ?? []} resources={resources ?? []} />
    </div>
  );
}
