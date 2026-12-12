import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export const metadata = createPageMetadata({
  title: 'About ARRRY',
  description: 'About ARRRY — Software Development Studio.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <PageScaffold
      sectionLabel="Company"
      title="About ARRRY"
      description="End-to-end software engineering studio partnering with startups, SMBs, and enterprises."
      phaseNote="Phase 02 Route Foundation — Full About page content is scheduled for Phase 08."
    />
  );
}
