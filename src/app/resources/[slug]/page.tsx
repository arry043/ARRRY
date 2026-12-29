import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublicResourceDetailBySlug } from '@/lib/resources/public-queries';
import { buildResourceDetailMetadata } from '@/lib/resources/seo';
import { createResourceDetailJsonLd, serializeJsonLd } from '@/lib/structured-data';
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
  return buildResourceDetailMetadata(res.resource);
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

  if (result.status === 'redirect') {
    const qs = new URLSearchParams();
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const val = str(k);
      if (val) qs.set(k, val);
    }
    const target = qs.toString()
      ? `/resources/${result.targetSlug}?${qs.toString()}`
      : `/resources/${result.targetSlug}`;
    permanentRedirect(target);
  }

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

  const jsonLd = createResourceDetailJsonLd(result.resource);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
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
    </>
  );
}
