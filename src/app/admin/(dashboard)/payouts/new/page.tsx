import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { PayoutForm } from '@/components/admin/earnings/PayoutForm';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getEarningsOverview } from '@/lib/server/admin-earnings';

export const dynamic = 'force-dynamic';

export default async function NewAdminPayoutPage() {
  const { supabase } = await requireAdmin();
  const [{ data: programs }, overview] = await Promise.all([
    supabase.from('affiliate_programs').select('id, name').order('name', { ascending: true }),
    getEarningsOverview(),
  ]);

  const unsettled = overview.transactions.filter(
    (t) => t.status === 'confirmed' || t.status === 'partially_settled',
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Record Payout"
        description="Log gross payout, fees, withholding, and reconcile against confirmed commissions."
      />
      <PayoutForm programs={programs ?? []} unsettledTransactions={unsettled} />
    </div>
  );
}
