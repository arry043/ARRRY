import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/metadata';
import { getPublicResourceDetailBySlug } from '@/lib/resources/public-queries';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { StatePanel } from '@/components/ui/StatePanel';
import { ResourceDetailView } from '@/components/resources/ResourceDetailView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getPublicResourceDetailBySlug(slug);
  if (res.status !== 'ok' || !res.resource) {
    return {};
  }
  return createPageMetadata({
    title: res.resource.seoTitle || res.resource.title,
    description:
      res.resource.seoDescription ||
      res.resource.summary ||
      res.resource.tagline ||
      `${res.resource.title} review and details on ARRRY Resources.`,
    path: `/resources/${res.resource.slug}`,
  });
}

export default async function ResourceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);

  const result = await getPublicResourceDetailBySlug(slug);

  if (result.status === 'disabled') {
    return (
      <main className="bg-white py-16">
        <Section surface="white" spacing="lg">
          <Container size="narrow">
            <StatePanel
              variant="empty"
              title="Resources are currently disabled"
              description="Check back soon for tools, platforms and recommendations."
            />
          </Container>
        </Section>
      </main>
    );
  }

  if (result.status === 'unavailable') {
    return (
      <main className="bg-white py-16">
        <Section surface="white" spacing="lg">
          <Container size="narrow">
            <StatePanel
              variant="error"
              title="Resource temporarily unavailable"
              description="Unable to load this resource right now. Please try again shortly."
            />
          </Container>
        </Section>
      </main>
    );
  }

  if (!result.resource) {
    notFound();
  }

  return (
    <ResourceDetailView
      resource={result.resource}
      relatedResources={result.relatedResources}
      analyticsEnabled={result.analyticsEnabled}
      utm={{
        source: str('utm_source'),
        medium: str('utm_medium'),
        campaign: str('utm_campaign'),
        content: str('utm_content'),
        term: str('utm_term'),
      }}
    />
  );
}
