import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isServiceSlug, serviceCategories } from '@/config/services';
import {
  getServiceMetadata,
  getServicePageData,
  getServiceStructuredData,
} from '@/content/services';
import { createBreadcrumbListJsonLd } from '@/lib/structured-data';
import { ServiceDetailTemplate } from '@/components/services/ServiceDetailTemplate';
import { ServiceRelatedArticles } from '@/components/services/ServiceRelatedArticles';

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceCategories.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return getServiceMetadata(slug);
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isServiceSlug(slug)) {
    notFound();
  }

  const service = getServicePageData(slug);
  const structuredData = getServiceStructuredData(slug);
  const breadcrumbJsonLd = createBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: service.title, path: `/services/${service.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([structuredData, breadcrumbJsonLd]),
        }}
      />
      <ServiceDetailTemplate service={service} />
      <ServiceRelatedArticles
        serviceSlug={service.slug}
        serviceTitle={service.title}
      />
    </>
  );
}
