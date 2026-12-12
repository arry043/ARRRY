import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isServiceSlug, serviceCategories } from '@/config/services';
import {
  getServiceMetadata,
  getServicePageData,
  getServiceStructuredData,
} from '@/content/services';
import { ServiceDetailTemplate } from '@/components/services/ServiceDetailTemplate';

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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ServiceDetailTemplate service={service} />
    </>
  );
}
