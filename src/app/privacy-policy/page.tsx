import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export const metadata = createPageMetadata({
  title: 'Privacy Policy',
  description: 'ARRRY Privacy Policy.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <PageScaffold
      sectionLabel="Legal"
      title="Privacy Policy"
      description="How ARRRY handles inquiry data and website privacy."
      phaseNote="Phase 02 Route Foundation — Final legal copy will be populated prior to launch."
    />
  );
}
