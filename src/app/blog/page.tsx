import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export const metadata = createPageMetadata({
  title: 'Insights & Blog',
  description: 'Engineering insights and technical articles from ARRRY.',
  path: '/blog',
});

export default function BlogPage() {
  return (
    <PageScaffold
      sectionLabel="Insights"
      title="Blog"
      description="Engineering articles, architecture notes, and technical guides."
      phaseNote="Phase 02 Route Foundation — Blog articles and MDX/content pipeline are scheduled for Phase 10."
    />
  );
}
