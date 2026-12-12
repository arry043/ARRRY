import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export const metadata = createPageMetadata({
  title: 'Contact & Project Inquiry',
  description: 'Start a software development project inquiry with ARRRY.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <PageScaffold
      sectionLabel="Inquiry"
      title="Contact & Project Inquiry"
      description="Share your project scope, goals, and timeline."
      phaseNote="Phase 02 Route Foundation — Validated inquiry form and server-side delivery are scheduled for Phase 09."
    />
  );
}
