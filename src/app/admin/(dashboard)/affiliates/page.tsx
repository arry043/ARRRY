import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { AffiliatesListClient } from '@/components/admin/affiliates/AffiliatesListClient';
import { listAffiliatePrograms } from '@/lib/server/admin-affiliates';

export const dynamic = 'force-dynamic';

export default async function AdminAffiliatesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);
  const page = Math.max(1, Number(str('page')) || 1);
  const pageSize = [10, 25, 50].includes(Number(str('pageSize')))
    ? Number(str('pageSize'))
    : 10;

  const data = await listAffiliatePrograms({
    q: str('q'),
    status: str('status'),
    network: str('network'),
    commissionEnabled: str('commission'),
    expiringSoon: str('expiring'),
    page,
    pageSize,
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Affiliate Programs"
        description="Manage merchant approvals, commission eligibility, and tracking restrictions independently of product listings."
      />
      <AffiliatesListClient data={data} currentPage={page} pageSize={pageSize} />
    </div>
  );
}
