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
    title: `Article: ${slug}`,
    path: `/blog/${slug}`,
    noIndex: true,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PageScaffold
      sectionLabel="Article"
      title={`Article: ${slug}`}
      description="Blog article detail route scaffold."
      backHref="/blog"
      backLabel="All Articles"
      phaseNote="Phase 02 Route Foundation — Article rendering will be implemented in Phase 10."
    />
  );
}
