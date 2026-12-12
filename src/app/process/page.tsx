import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export const metadata = createPageMetadata({
  title: 'How We Work',
  description: 'ARRRY end-to-end software development process.',
  path: '/process',
});

export default function ProcessPage() {
  return (
    <PageScaffold
      sectionLabel="Methodology"
      title="How We Work"
      description="Structured delivery from discovery and architecture through design, engineering, QA, deployment, and support."
      phaseNote="Phase 02 Route Foundation — Full Process page content is scheduled for Phase 08."
    />
  );
}
