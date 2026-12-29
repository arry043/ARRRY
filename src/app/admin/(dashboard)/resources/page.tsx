import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { ResourceListClient } from '@/components/admin/resources/ResourceListClient';
import { listAdminCategoriesWithCounts } from '@/lib/server/admin-categories';
import { listAdminResources } from '@/lib/server/admin-resources';

export const dynamic = 'force-dynamic';

export default async function AdminResourcesPage({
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

  const [data, categories] = await Promise.all([
    listAdminResources({
      q: str('q'),
      status: str('status'),
      categoryId: str('category'),
      pricingModel: str('pricing'),
      experienceLevel: str('experience'),
      featured: str('featured'),
      sort: str('sort'),
      page,
      pageSize,
    }),
    listAdminCategoriesWithCounts(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Resources"
        description="Manage recommendations, drafts, schedules, and published products."
      />
      <ResourceListClient
        data={data}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        currentPage={page}
        pageSize={pageSize}
      />
    </div>
  );
}
