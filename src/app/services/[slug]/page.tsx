import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getServiceBySlug, serviceCategories } from '@/config/services';
import { createPageMetadata } from '@/lib/metadata';
import { PageScaffold } from '@/components/shared/PageScaffold';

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
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return createPageMetadata({
    title: service.title,
    description: service.shortDescription,
    path: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <PageScaffold
      sectionLabel={service.isCore ? 'Core Service' : 'Service Category'}
      title={service.title}
      description={service.shortDescription}
      backHref="/services"
      backLabel="All Services"
      phaseNote="Phase 02 Route Foundation — Dedicated service content and interactive demonstrations are scheduled for Phase 05 and Phase 06."
    />
  );
}
