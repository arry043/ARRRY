import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return createPageMetadata({
    title: `Case Study: ${slug}`,
    path: `/work/${slug}`,
    noIndex: true,
  });
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PageScaffold
      sectionLabel="Case Study"
      title={`Project: ${slug}`}
      description="Case study detail route scaffold."
      backHref="/work"
      backLabel="All Work"
      phaseNote="Phase 02 Route Foundation — Case study content will be populated in Phase 07."
    />
  );
}
