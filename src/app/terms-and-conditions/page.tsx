import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export const metadata = createPageMetadata({
  title: 'Terms & Conditions',
  description: 'ARRRY Terms & Conditions.',
  path: '/terms-and-conditions',
});

export default function TermsAndConditionsPage() {
  return (
    <PageScaffold
      sectionLabel="Legal"
      title="Terms & Conditions"
      description="Terms governing the use of the ARRRY website."
      phaseNote="Phase 02 Route Foundation — Final legal copy will be populated prior to launch."
    />
  );
}
