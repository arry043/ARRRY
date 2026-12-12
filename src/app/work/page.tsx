import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export const metadata = createPageMetadata({
  title: 'Work',
  description: 'Selected software engineering projects and case studies by ARRRY.',
  path: '/work',
});

export default function WorkPage() {
  return (
    <PageScaffold
      sectionLabel="Portfolio"
      title="Work & Case Studies"
      description="Verified project case studies and engineering outcomes."
      phaseNote="Phase 02 Route Foundation — Real approved portfolio projects will be added in Phase 07."
    />
  );
}
