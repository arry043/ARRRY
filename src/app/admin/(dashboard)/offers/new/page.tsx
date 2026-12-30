import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { OfferEditorForm } from '@/components/admin/offers/OfferEditorForm';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function NewAdminOfferPage() {
  const { supabase } = await requireAdmin();
  const [{ data: resources }, { data: programs }] = await Promise.all([
    supabase.from('resources').select('id, title').order('title', { ascending: true }),
    supabase.from('affiliate_programs').select('id, name').order('name', { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="New Offer"
        description="Add a verified promotional offer or coupon."
      />
      <OfferEditorForm resources={resources ?? []} programs={programs ?? []} />
    </div>
  );
}
