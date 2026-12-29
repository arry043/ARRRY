import { notFound } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { AffiliateProgramEditorForm } from '@/components/admin/affiliates/AffiliateProgramEditorForm';
import { getAffiliateProgramById } from '@/lib/server/admin-affiliates';

export const dynamic = 'force-dynamic';

export default async function EditAffiliateProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await getAffiliateProgramById(id);

  if (!row) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Edit: ${row.name}`}
        description={`${row.merchant_name}${row.network ? ` · ${row.network}` : ''}`}
      />
      <AffiliateProgramEditorForm mode="edit" initialRow={row} />
    </div>
  );
}
