import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { CampaignForm } from '@/components/admin/campaigns/CampaignForm';
import { requireAdmin } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function NewCampaignPage() {
  await requireAdmin();
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="New Campaign"
        description="Create a persistent first-party UTM campaign link for ARRRY Resources."
      />
      <CampaignForm />
    </div>
  );
}
