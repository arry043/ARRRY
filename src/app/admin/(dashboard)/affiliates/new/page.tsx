import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { AffiliateProgramEditorForm } from '@/components/admin/affiliates/AffiliateProgramEditorForm';

export const dynamic = 'force-dynamic';

export default function NewAffiliateProgramPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Add affiliate programme"
        description="Register a merchant affiliate relationship and its operational rules."
      />
      <AffiliateProgramEditorForm mode="create" />
    </div>
  );
}
